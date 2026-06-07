export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-transparent">
                <img src="/images/logo.png" alt="Structify Logo" className="size-full object-contain" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-bold tracking-tight text-gray-900 dark:text-white">
                    Structify
                </span>
                <span className="truncate text-[10px] uppercase font-semibold text-[#43B275] tracking-wider">
                    Admin Panel
                </span>
            </div>
        </>
    );
}
