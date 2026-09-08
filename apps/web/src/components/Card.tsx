
interface CardProps {
    title: string;
    description: string;
}

export default function Card({title, description}: CardProps) {
    return (
        <>
            <div className="flex flex-col p-2 shadow-md shadow-[#d2d1cc] rounded-md w-full h-25">
                <h1 className="text-xl">{title}</h1>
                <p className="w-full flex h-full justify-center align-middle text-2xl">{description}</p>
            </div>
        </>
    )
}