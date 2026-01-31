import { useParams } from "react-router-dom";

export default function Task() {
    const { id } = useParams();

    return (
        <div>
            <h1 className="text-2xl font-bold">Task Details</h1>
            <p className="text-zinc-400">Task ID: {id}</p>
        </div>
    );
}
