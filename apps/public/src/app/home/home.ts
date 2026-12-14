import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, Scroll } from '@angular/router';
import {
  galleryQueryFromParams,
  galleryQueryToParams,
  UNFILTERED_QUERY,
  type GalleryQuery,
} from '@tigy/gallery';
import { TIGY_ID } from '@tigy/models';
import type { PickerPerson } from '../../api/types';
import { CatalogService } from '../catalog/catalog.service';
import { TopBar } from '../chrome/top-bar';
import { GalleryPlaceService } from '../gallery/gallery-place.service';
import { HeadService } from '../head/head.service';
import { injectServerResponse } from '../head/server-response';
import { Mark } from '../markings/mark';
import { Paw } from '../markings/paw';
import { Stripes } from '../markings/stripes';
import { NsfwSwitchService } from '../nsfw/nsfw-switch.service';
import { monthRange, pieceCount } from '../shared/format';
import { latest } from './resources';
import { avatarUrl } from '../shared/urls';
import { SocialLink } from '../social/social-link';
import { FilterRow } from './filter-row/filter-row';
import { pickerChoices } from './filter-row/picker-choices';
import { injectGalleryPages } from './gallery-pages';
import { TailTimeline } from './tail-timeline/tail-timeline';
import { toTile } from './tiles/tile';
import { Tiles } from './tiles/tiles';

/** Repeated query parameters arrive as a list. */
type QueryParam = string | string[] | undefined;

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    TopBar,
    Mark,
    Paw,
    Stripes,
    SocialLink,
    FilterRow,
    Tiles,
    TailTimeline,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomePage {
  readonly character = input<QueryParam>();
  readonly artist = input<QueryParam>();
  readonly tag = input<QueryParam>();
  readonly year = input<QueryParam>();
  readonly rating = input<QueryParam>();
  readonly sort = input<QueryParam>();

  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly place = inject(GalleryPlaceService);
  private readonly nsfwSwitch = inject(NsfwSwitchService);
  private readonly isNsfwShown = this.nsfwSwitch.isOn;

  protected readonly query = computed(
    () =>
      galleryQueryFromParams({
        character: this.character(),
        artist: this.artist(),
        tag: this.tag(),
        year: this.year(),
        rating: this.rating(),
        sort: this.sort(),
      }),
    { equal: isSameQuery },
  );

  /** Which gallery this is: its filters, sort and the NSFW switch. */
  private readonly key = computed(() =>
    JSON.stringify([galleryQueryToParams(this.query()), this.isNsfwShown()]),
  );

  protected readonly pages = injectGalleryPages({
    query: this.query,
    includeNsfw: this.isNsfwShown,
    key: this.key,
    restored: this.place.take(),
  });

  private readonly homeResource = this.catalog.home(this.isNsfwShown);
  protected readonly home = latest(this.homeResource);
  // Only for active people the choices leave out, such as one no piece matches.
  private readonly people = this.catalog.people(() => {
    if (this.pages.isLoadingFirst()) return undefined;
    const { characterIds, artistIds } = this.query();
    const choices = this.pages.first()?.choices;
    const isUnnamed = (ids: readonly string[], named?: PickerPerson[]) =>
      ids.some((id) => !named?.some((person) => person.id === id));
    return isUnnamed(characterIds, choices?.characters) ||
      isUnnamed(artistIds, choices?.artists)
      ? this.isNsfwShown()
      : undefined;
  });

  /** Empties the gallery at once, while the NSFW pieces' page is still the one loaded. */
  protected readonly isWaitingForSwitch = computed(
    () => this.query().isNsfwOnly && !this.isNsfwShown(),
  );
  protected readonly tiles = computed(() =>
    this.isWaitingForSwitch() ? [] : this.pages.rows().map(toTile),
  );
  /** An empty page still held says nothing about the one on its way. */
  protected readonly isLoadingEmpty = computed(
    () =>
      !this.tiles().length &&
      !this.isWaitingForSwitch() &&
      this.pages.isLoadingFirst(),
  );
  protected readonly emptyPage = computed(() =>
    this.isLoadingEmpty() ? undefined : this.pages.first(),
  );
  private readonly hasHeaderFailed = computed(
    () => this.homeResource.error() !== undefined && !this.home(),
  );

  protected readonly ownerName = computed(
    () => this.home()?.owner?.name ?? 'Tigy',
  );
  protected readonly ownerAvatar = computed(() =>
    this.home()?.owner?.avatar ? avatarUrl(TIGY_ID) : null,
  );
  protected readonly socialLinks = computed(
    () => this.home()?.owner?.links ?? [],
  );
  protected readonly overview = computed(() => {
    const home = this.home();
    if (!home?.count || !home.oldest || !home.newest) return null;
    return `${pieceCount(home.count)} · ${monthRange(home.oldest, home.newest)}`;
  });

  protected readonly choices = computed(() =>
    pickerChoices(this.query(), this.pages.first()?.choices, (id) =>
      this.personName(id),
    ),
  );
  protected readonly otherSortParams = computed(() =>
    galleryQueryToParams({
      ...this.query(),
      sort: this.query().sort === 'newest' ? 'oldest' : 'newest',
    }),
  );
  protected readonly canPickNsfwOnly = computed(
    () => this.isNsfwShown() && !!this.pages.first()?.choices?.nsfwCount,
  );
  protected readonly otherNsfwOnlyParams = computed(() =>
    galleryQueryToParams({
      ...this.query(),
      isNsfwOnly: !this.query().isNsfwOnly,
    }),
  );
  protected readonly cleared = computed(() =>
    galleryQueryToParams({ ...UNFILTERED_QUERY, sort: this.query().sort }),
  );

  /** Year marks in gallery order. */
  protected readonly years = computed(() => {
    if (this.isWaitingForSwitch()) return [];
    const years = this.pages.first()?.years ?? [];
    return this.query().sort === 'oldest' ? [...years].reverse() : years;
  });

  private readonly sentinel = viewChild<ElementRef<HTMLElement>>('sentinel');
  private readonly galleryStart =
    viewChild<ElementRef<HTMLElement>>('galleryStart');
  private readonly tilesList = viewChild(Tiles);
  /** The piece the timeline asked for, until it is in view. Only DOM work reads it. */
  private travelTarget: number | undefined;
  private observer: IntersectionObserver | undefined;

  constructor() {
    inject(HeadService).siteCard();
    const response = injectServerResponse();
    effect(() => {
      if (this.pages.hasFailed() || this.hasHeaderFailed()) {
        response.unavailable();
      }
    });

    // For the artwork page's link back.
    effect(() => {
      const tree = this.router.createUrlTree(['/'], {
        queryParams: galleryQueryToParams(this.query()),
      });
      this.place.rememberAddress(this.router.serializeUrl(tree));
    });

    // A picker's choice skips the router's scroll to the top; show the result from its start.
    // Back and Forward bring that state back too, but keep their restored position.
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      const navigation = this.router.lastSuccessfulNavigation();
      if (
        event instanceof Scroll &&
        navigation?.trigger !== 'popstate' &&
        navigation?.extras.state?.['keepGallery']
      ) {
        this.keepGalleryInView();
      }
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) this.pages.loadMore();
        },
        { rootMargin: '0px 0px 300px 0px' },
      );
      destroyRef.onDestroy(() => {
        this.observer?.disconnect();
        this.keepPlace();
      });
    });

    // A page that still leaves the end in view changes no intersection, so ask the observer
    // again after each page renders; and keep bringing the timeline's piece into view.
    afterRenderEffect(() => {
      this.pages.rows();
      const sentinel = this.sentinel()?.nativeElement;
      if (this.observer && sentinel) {
        this.observer.unobserve(sentinel);
        this.observer.observe(sentinel);
      }
      this.bringTargetIntoView();
    });
  }

  protected showNsfw(): void {
    this.nsfwSwitch.set(true);
  }

  protected travel(index: number): void {
    this.travelTarget = index;
    this.bringTargetIntoView();
  }

  /** A piece not loaded yet: scrolling to the end makes the observer load the next page. */
  private bringTargetIntoView(): void {
    const target = this.travelTarget;
    if (target === undefined) return;
    if (this.tilesList()?.scrollToTile(target) || !this.pages.hasMore()) {
      this.travelTarget = undefined;
    } else {
      this.sentinel()?.nativeElement.scrollIntoView({ block: 'end' });
    }
  }

  /** Scrolls back only when the visitor is past the gallery's start, never down to it. */
  private keepGalleryInView(): void {
    const start = this.galleryStart()?.nativeElement;
    if (!start) return;
    const stuckAt = parseFloat(getComputedStyle(start).scrollMarginTop);
    if (start.getBoundingClientRect().top < stuckAt) {
      start.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  private keepPlace(): void {
    const first = this.pages.first();
    if (!first) return;
    const target = this.router.currentNavigation()?.finalUrl;
    const isLeavingForArtwork =
      !!target && this.router.serializeUrl(target).startsWith('/i/');
    this.place.keep(
      { key: this.key(), first, more: this.pages.more() },
      isLeavingForArtwork,
    );
  }

  /** Null while the names load. */
  private personName(id: string): string | null {
    if (!this.people.hasValue()) {
      return this.people.error() ? id : null;
    }
    const { characters, artists } = this.people.value();
    return (
      [...characters, ...artists].find((person) => person.id === id)?.name ??
      'Unknown person'
    );
  }
}

function isSameQuery(a: GalleryQuery, b: GalleryQuery): boolean {
  return (
    JSON.stringify(galleryQueryToParams(a)) ===
    JSON.stringify(galleryQueryToParams(b))
  );
}
