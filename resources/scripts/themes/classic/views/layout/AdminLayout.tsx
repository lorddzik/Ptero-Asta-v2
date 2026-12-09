import { useEffect, useState, type ReactNode } from 'react';
import {
    Blocks,
    ChevronDown,
    Database,
    Egg,
    FolderTree,
    History,
    KeyRound,
    LayoutDashboard,
    MapPin,
    Menu,
    Network,
    Palette,
    Puzzle,
    Server,
    Settings,
    Tag,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { cn, Icon, NavigationLabel, usePanelLocation } from '@/sdk';
import {
    Main,
    Navigation,
    NavigationLink,
    Slot,
    useActiveNavItem,
    type NavigationModel,
    type NavItem,
    type ViewProps,
} from '@/sdk/theme';

// The panel's own items render these directly, so they never wait for the icon catalog.
const icons = new Map<string, LucideIcon>([
    ['layout-dashboard', LayoutDashboard],
    ['history', History],
    ['settings', Settings],
    ['users', Users],
    ['map-pin', MapPin],
    ['network', Network],
    ['server', Server],
    ['database', Database],
    ['folder-tree', FolderTree],
    ['egg', Egg],
    ['tag', Tag],
    ['blocks', Blocks],
    ['palette', Palette],
    ['key-round', KeyRound],
]);

const itemClass = [
    'flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-bold no-underline border-2 border-transparent',
    'text-muted-foreground transition-[background-color,color,border-color,box-shadow] duration-100',
    'hover:bg-card hover:text-foreground hover:border-black hover:shadow-[2px_2px_0_#000]',
    'data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:border-black data-[status=active]:shadow-[2px_2px_0_#000] data-[status=active]:font-extrabold',
].join(' ');

const extensionItemsClass = [
    'contents',
    '[&_a]:flex [&_a]:items-center [&_a]:gap-3 [&_a]:rounded-sm [&_a]:py-2 [&_a]:pr-3 [&_a]:pl-10 [&_a]:text-sm [&_a]:font-bold [&_a]:no-underline [&_a]:border-2 [&_a]:border-transparent',
    '[&_a]:text-muted-foreground [&_a]:transition-colors [&_a]:duration-100',
    '[&_a:hover]:bg-card [&_a:hover]:text-foreground [&_a:hover]:border-black',
    '[&_a[data-status=active]]:bg-primary [&_a[data-status=active]]:text-primary-foreground [&_a[data-status=active]]:border-black [&_a[data-status=active]]:shadow-[2px_2px_0_#000]',
].join(' ');

function ItemLabel({ item, badge }: { item: NavItem; badge: ReactNode }) {
    const glyph = item.extensionId === undefined && item.icon ? icons.get(item.icon) : undefined;

    return (
        <>
            {(glyph !== undefined || !item.icon) && <Icon icon={glyph ?? Puzzle} className='w-4 h-4 shrink-0' />}
            <NavigationLabel label={item.label} group={item.group} icon={glyph ? null : item.icon} badge={badge} />
        </>
    );
}

function AdminSidebar({ nav }: { nav: NavigationModel }) {
    const [open, setOpen] = useState(false);
    const { pathname } = usePanelLocation();
    const current = useActiveNavItem(nav.items);

    useEffect(() => setOpen(false), [pathname]);

    return (
        <div className={cn('w-full shrink-0 px-4 pt-4', 'lg:w-sidebar lg:px-0 lg:pt-0')}>
            <button
                type='button'
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls='admin-sidebar-nav'
                className={cn(
                    'flex w-full items-center gap-3 rounded-sm bg-card border-2 border-black px-3 py-2 text-sm font-bold text-foreground shadow-[3px_3px_0_#000]',
                    'transition-colors duration-100 hover:bg-muted lg:hidden'
                )}
            >
                <Icon icon={Menu} className='w-4 h-4 shrink-0' />
                <span className='flex-1 min-w-0 truncate text-left'>{current?.label ?? 'Administration'}</span>
                <Icon
                    icon={ChevronDown}
                    className={cn('w-4 h-4 shrink-0 transition-transform', open && 'rotate-180')}
                />
            </button>
            <nav
                id='admin-sidebar-nav'
                aria-label='Administration'
                className={cn(
                    'mt-2 flex-col gap-0.5',
                    'lg:sticky lg:top-0 lg:mt-0 lg:flex lg:max-h-dvh lg:overflow-y-auto lg:px-4 lg:py-6',
                    open ? 'flex' : 'hidden'
                )}
            >
                <div className={extensionItemsClass}>
                    <Slot name='panel.navigation.before' />
                </div>
                <Navigation items={nav.items}>
                    {(item, state) => (
                        <NavigationLink item={item} className={itemClass}>
                            <ItemLabel item={item} badge={state.badge} />
                        </NavigationLink>
                    )}
                </Navigation>
                <div className={extensionItemsClass}>
                    <Slot name='panel.navigation.after' />
                </div>
            </nav>
        </div>
    );
}

export default function AdminLayout({ model, className, children }: ViewProps<'layout.admin'>) {
    return (
        <div className={cn('mx-auto flex w-full max-w-panel flex-col lg:flex-row', className)}>
            <AdminSidebar nav={model.nav} />
            <div className='min-w-0 flex-1 xl:pl-4'>
                <Main>{children}</Main>
            </div>
        </div>
    );
}
