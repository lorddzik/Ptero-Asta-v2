import { Layers, LogOut, Moon, Sun, UserCog } from 'lucide-react';
import { Avatar, DropdownMenu, Icon, PanelLink, SpinnerOverlay, Tooltip } from '@/sdk';
import { Main, Slot, View, type AppLayoutLink, type AppLayoutModel, type ViewProps } from '@/sdk/theme';

const navItemClass = [
    'flex h-full shrink-0 items-center px-2.5 sm:px-4 no-underline text-muted-foreground font-bold cursor-pointer',
    'transition-[background-color,color,box-shadow] duration-100 hover:bg-muted hover:text-foreground',
    'data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:shadow-[inset_0_-3px_0_#000]',
].join(' ');

const schemeLabels = { dark: 'Dark', light: 'Light' } as const;

function LinkIcon({ link, user }: { link: AppLayoutLink; user: AppLayoutModel['user'] }) {
    if (link.id === 'account') {
        return (
            <span className='flex items-center w-5 h-5'>
                <Avatar name={user.uuid} image={user.avatar} />
            </span>
        );
    }

    return <Icon icon={link.id === 'admin' ? UserCog : Layers} />;
}

/** Only rendered when the theme offers more than one scheme. */
function SchemeMenu({
    model,
    setScheme,
}: {
    model: AppLayoutModel;
    setScheme: NonNullable<AppLayoutModel['setScheme']>;
}) {
    return (
        <DropdownMenu
            triggerClassName={navItemClass}
            triggerContent={
                <>
                    <Icon icon={model.scheme === 'light' ? Sun : Moon} aria-hidden />
                    <span className='sr-only'>Color scheme</span>
                </>
            }
        >
            {model.schemes.map((scheme) => (
                <DropdownMenu.Item key={scheme} checked={scheme === model.preference} onClick={() => setScheme(scheme)}>
                    {schemeLabels[scheme]}
                </DropdownMenu.Item>
            ))}
            <DropdownMenu.Item checked={model.preference === 'system'} onClick={() => setScheme('system')}>
                System
            </DropdownMenu.Item>
        </DropdownMenu>
    );
}

function NavigationBar({ model }: { model: AppLayoutModel }) {
    return (
        <div className='sticky top-0 z-40 w-full bg-card border-b-2 border-black shadow-[0_4px_0_#000] overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden'>
            <SpinnerOverlay visible={model.signingOut} />
            <div className='mx-auto flex h-14 w-full max-w-panel items-center'>
                <div id='logo' className='flex-1 min-w-0 overflow-hidden'>
                    <PanelLink
                        destination={{ to: '/' }}
                        className='inline-flex max-w-full items-center gap-2 sm:gap-3 text-base sm:text-xl font-header font-black uppercase tracking-wide px-3 sm:px-4 no-underline text-foreground hover:text-accent transition-colors duration-100'
                    >
                        {model.brand.logoUrl ? (
                            <img src={model.brand.logoUrl} alt={model.brand.name} className='h-8 w-auto shrink-0' />
                        ) : (
                            <>
                                <img
                                    src='/assets/svgs/asta.svg'
                                    alt='Asta'
                                    width={32}
                                    height={32}
                                    className='w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full object-cover border-2 border-black shadow-[2px_2px_0_#000]'
                                    style={{ objectPosition: '50% 25%' }}
                                />
                                <span className='truncate'>{model.brand.name || 'Asta Panel'}</span>
                            </>
                        )}
                    </PanelLink>
                </div>
                <div className='flex h-full shrink-0 items-center justify-center'>
                    <Slot name='nav.items.before' />
                    <View name='app.search' className={navItemClass} />
                    {model.links.map((link) => (
                        <Tooltip key={link.id} placement='bottom' content={link.label}>
                            <PanelLink
                                destination={link.destination}
                                exact={link.exact}
                                className={navItemClass}
                                aria-label={link.label}
                            >
                                <LinkIcon link={link} user={model.user} />
                            </PanelLink>
                        </Tooltip>
                    ))}
                    {model.setScheme && <SchemeMenu model={model} setScheme={model.setScheme} />}
                    <Tooltip placement='bottom' content='Sign Out'>
                        <button type='button' aria-label='Sign Out' onClick={model.signOut} className={navItemClass}>
                            <Icon icon={LogOut} />
                        </button>
                    </Tooltip>
                    <Slot name='nav.items.after' />
                </div>
            </div>
        </div>
    );
}

export default function AppLayout({ model, className, children }: ViewProps<'layout.app'>) {
    return (
        <div className={className}>
            <NavigationBar model={model} />
            <Main>{children}</Main>
        </div>
    );
}
