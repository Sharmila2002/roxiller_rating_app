import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

type Rating = {
    id: number;
    score: number;
    user: { id: number; name: string; email: string };
};

type Store = {
    id: number;
    name: string;
    email: string;
    address: string;
    avgRating: number;
    ratings: Rating[];
};

export default function StoreDetailsPage() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [store, setStore] = useState<Store | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchStoreDetails = async () => {
        try {
            const res = await fetch(`http://localhost:3000/admin/stores/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setStore(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchStoreDetails();
    }, [id]);

    if (loading) return <p className="p-6">Loading...</p>;
    if (!store) return <p className="p-6">Store not found</p>;

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
            >
                ← Back
            </button>

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h1 className="text-2xl font-bold">{store.name}</h1>
                <p className="text-gray-600">{store.email}</p>
                <p className="text-gray-600">{store.address}</p>
                <p className="mt-2 text-yellow-500 font-semibold">
                    ⭐ Average Rating: {store.avgRating?.toFixed(1) || "N/A"}
                </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4">Ratings</h2>
                {store.ratings.length === 0 ? (
                    <p className="text-gray-500">No ratings yet.</p>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">User</th>
                                <th className="p-3 text-left">Email</th>
                                <th className="p-3 text-left">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {store.ratings.map((r) => (
                                <tr key={r.id} className="border-t hover:bg-gray-50">
                                    <td className="p-3">{r.user.name}</td>
                                    <td className="p-3">{r.user.email}</td>
                                    <td className="p-3 text-yellow-600 font-bold">⭐ {r.score}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
