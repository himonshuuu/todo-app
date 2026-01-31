
import { useParams } from "react-router-dom";

export default function Folder() {
    const { id } = useParams();
    return (
        <div>
            <h1>Folder</h1>
            <p>{id}</p>
        </div>
    );
}