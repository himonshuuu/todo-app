import { useParams } from "react-router-dom";

export default function Team() {
    const { id } = useParams();

    return (
        <div>
            <h1>Team</h1>
            <p>{id}</p>
        </div>
    );
}