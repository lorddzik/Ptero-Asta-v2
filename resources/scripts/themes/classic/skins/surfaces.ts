import type { CompleteSkin, UiTone } from '@/sdk/theme';

export const card = {
    root: {
        base: 'bg-card rounded-sm border-2 border-black shadow-[4px_4px_0_#000]',
        variants: {
            titled: { true: '', false: 'p-4 relative' },
            loading: { true: 'relative' },
        },
    },
    header: {
        base: 'bg-muted rounded-t-xs p-3 border-b-2 border-black',
        variants: { actions: { true: 'flex items-center justify-between gap-3' } },
    },
    title: 'font-header text-sm font-extrabold uppercase tracking-wide text-foreground',
    icon: 'mr-2 text-accent',
    actions: 'flex shrink-0 items-center gap-2',
    body: 'p-4',
} satisfies CompleteSkin<'Card'>;

const statusFills = {
    neutral: 'bg-popover',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-destructive',
    info: 'bg-primary',
    accent: 'bg-accent',
} satisfies Record<UiTone, string>;

export const listRow = {
    root: {
        base: 'group relative flex rounded-sm no-underline text-foreground items-center bg-card p-4 border-2 border-black shadow-[4px_4px_0_#000] overflow-hidden',
        variants: {
            interactive: {
                true: 'transition-[transform,box-shadow,background-color] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
            },
        },
    },
    icon: 'flex w-14 h-14 shrink-0 items-center justify-center rounded-sm border-2 border-black bg-muted p-3 shadow-[2px_2px_0_#000]',
    title: 'text-lg font-extrabold wrap-break-word',
    description: 'text-sm text-muted-foreground wrap-break-word line-clamp-2',
    // A bar down the row's right edge.
    status: ({ status }) =>
        `absolute right-0 z-20 m-1.5 h-[calc(100%-0.75rem)] w-2.5 rounded-xs border border-black ${statusFills[status ?? 'neutral']}`,
} satisfies CompleteSkin<'ListRow'>;

export const pageFooter = {
    root: 'page-width mb-4',
    text: 'text-center text-muted-foreground text-xs',
    link: 'no-underline text-muted-foreground hover:text-muted-foreground',
} satisfies CompleteSkin<'PageFooter'>;

export const pageHeading = {
    root: 'mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
    text: 'min-w-0',
    title: 'font-header text-2xl font-extrabold uppercase tracking-tight text-foreground',
    description: 'mt-1 text-sm leading-relaxed text-muted-foreground',
    actions: 'shrink-0',
} satisfies CompleteSkin<'PageHeading'>;
