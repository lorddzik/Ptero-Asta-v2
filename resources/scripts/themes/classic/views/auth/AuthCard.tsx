import { use, type ReactNode } from 'react';
import { cn, Form } from '@/sdk';
import { AuthBrandContext } from './brand';

interface Props {
    title: string;
    submit: () => void;
    className?: string;
    children: ReactNode;
}

/** The sign-in card: the form beside the logo, under a title and above the copyright. */
export default function AuthCard({ title, submit, className, children }: Props) {
    const brand = use(AuthBrandContext);

    return (
        <div className={cn('sm:mx-auto sm:w-4/5 md:p-10 lg:w-3/5 xl:w-full xl:max-w-auth', className)}>
            <h2 className='text-3xl text-center text-foreground font-extrabold uppercase tracking-wide py-4'>{title}</h2>
            <Form form={{ handleSubmit: submit }} className='w-full flex'>
                <div className='md:flex w-full bg-card text-card-foreground border-[3px] border-black shadow-[8px_8px_0_#00D2FF] rounded-sm p-6 md:pl-2 mx-1'>
                    <div className='flex-none select-none mb-6 md:mb-0 self-center flex items-center justify-center p-4'>
                        {brand?.logoUrl ? (
                            <img
                                src={brand.logoUrl}
                                alt={brand.name}
                                width={224}
                                height={224}
                                className='block w-36 md:w-52 max-h-56 object-contain mx-auto'
                            />
                        ) : (
                            <img
                                src='/assets/astabrand-square.png'
                                alt={brand?.name || 'Asta Panel'}
                                width={224}
                                height={224}
                                className='block w-40 md:w-52 max-h-56 object-contain mx-auto drop-shadow-[4px_4px_0_#000]'
                            />
                        )}
                    </div>
                    <div className='flex-1'>{children}</div>
                </div>
            </Form>
            <p className='text-center text-muted-foreground text-xs font-semibold mt-5'>
                &copy; 2015 - <span suppressHydrationWarning>{new Date().getFullYear()}</span>
                &nbsp;
                <span className='text-foreground font-bold'>{brand?.name || 'Asta Panel'}</span>
            </p>
        </div>
    );
}

export const authLinkClass = 'text-xs text-muted-foreground tracking-wide uppercase no-underline hover:text-foreground';
