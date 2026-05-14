import { useEffect, useState } from "react";
import axios from "axios";

export default function Uploads() {
    const [data, setData] = useState([]);

    useEffect(() => {
        const fetchUploads = async () => {
            try {
                const res = await axios.get("http://localhost:5001/api/images");
                setData(res.data);
            } catch (err) {
                console.error(err);
            }
        };

        fetchUploads();
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">All Uploads 📂</h1>

            <div className="grid grid-cols-4 gap-4">
                {data.map((item) => (
                    <div
                        key={item._id}
                        className="bg-white p-3 rounded-xl shadow"
                    >
                        <img
                            src={item.imageUrl}
                            alt="grid"
                            className="rounded mb-2"
                        />

                        <p className="text-sm font-semibold">
                            {item.gridId}
                        </p>

                        <p
                            className={
                                item.status.includes("Suspicious")
                                    ? "text-red-500"
                                    : "text-green-600"
                            }
                        >
                            {item.status}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}