import { useEffect, useState } from "react";
import axios from "axios";

export default function Reports() {
    const [data, setData] = useState([]);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const res = await axios.get("http://localhost:5001/api/images");
                const suspicious = res.data.filter((d) =>
                    d.status.includes("Suspicious")
                );
                setData(suspicious);
            } catch (err) {
                console.error(err);
            }
        };

        fetchReports();
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Suspicious Reports 🚨</h1>

            <div className="bg-white p-4 rounded-xl shadow">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b text-left">
                            <th className="py-2">Grid</th>
                            <th>Status</th>
                            <th>Time</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.map((item) => (
                            <tr key={item._id} className="border-b">
                                <td className="py-2">{item.gridId}</td>
                                <td className="text-red-500 font-semibold">
                                    {item.status}
                                </td>
                                <td>
                                    {new Date(item.uploadedAt).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {data.length === 0 && (
                    <p className="text-gray-500 mt-3">
                        No suspicious activity detected ✅
                    </p>
                )}
            </div>
        </div>
    );
}