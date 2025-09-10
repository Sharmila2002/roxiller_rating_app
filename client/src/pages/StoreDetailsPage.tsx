import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

interface User {
    id: number;
    name: string;
    email: string;
    address: string;
}

interface Rating {
    id: number;
    score: number;
    user: User;
}

interface Store {
    id: number;
    name: string;
    email: string;
    address: string;
    owner: { id: number; name: string; email: string };
    avgRating: number | null;
    ratings: Rating[];
}

export default function StoreDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const [store, setStore] = useState<Store | null>(null);
    const [score, setScore] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    // Fetch store details
    const fetchStore = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/stores/${id}`);
            const data = await res.json();
            setStore(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStore();
    }, [id]);

    // Submit or update rating
    const submitRating = async () => {
        if (score < 1 || score > 5) {
            alert("Please select a rating between 1 and 5");
            return;
        }

        try {
            const res = await fetch("/api/ratings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({ storeId: Number(id), value: score }),
            });

            if (!res.ok) throw new Error("Failed to submit rating");

            const data = await res.json(); // { message, rating }

            // Update store state instantly
            if (store) {
                // Check if user already rated
                const existingIndex = store.ratings.findIndex(
                    (r) => r.user.id === data.rating.user.id
                );

                let updatedRatings = [...store.ratings];
                if (existingIndex >= 0) {
                    updatedRatings[existingIndex] = {
                        id: data.rating.id,
                        score: data.rating.value,
                        user: data.rating.user,
                    };
                } else {
                    updatedRatings.push({
                        id: data.rating.id,
                        score: data.rating.value,
                        user: data.rating.user,
                    });
                }

                // Recalculate average
                const avg =
                    updatedRatings.reduce((sum, r) => sum + r.score, 0) /
                    updatedRatings.length;

                setStore({ ...store, ratings: updatedRatings, avgRating: avg });
                setScore(0); // Reset selected score
            }
        } catch (err) {
            console.error(err);
            alert("Error submitting rating");
        }
    };

    if (loading) return <p className="p-6">Loading...</p>;
    if (!store) return <p className="p-6">Store not found</p>;

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h1 className="text-2xl font-bold">{store.name}</h1>
                <p className="text-gray-600">{store.email}</p>
                <p className="text-gray-600">{store.address}</p>
                <p className="mt-2">Owner: {store.owner.name}</p>
                <p className="mt-2 font-semibold">
                    ⭐ Average Rating: {store.avgRating?.toFixed(1) || "No ratings"}
                </p>
            </div>

            {/* Rating Form */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="font-semibold mb-2">Give / Update Your Rating</h2>
                <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button
                            key={n}
                            type="button"
                            onClick={() => setScore(n)}
                            className={`text-2xl ${score >= n ? "text-yellow-500" : "text-gray-300"
                                } hover:text-yellow-400 transition`}
                        >
                            ★
                        </button>
                    ))}
                    <button
                        onClick={submitRating}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Submit
                    </button>
                </div>
            </div>

            {/* Reviews */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="font-semibold mb-4">Reviews</h2>
                {store.ratings.length === 0 && <p>No reviews yet.</p>}
                <ul className="space-y-3">
                    {store.ratings.map((r) => (
                        <li key={r.id} className="border rounded p-3">
                            <p className="font-medium">
                                {r.user.name} ({r.user.email})
                            </p>
                            <p>⭐ {r.score}</p>
                            <p className="text-sm text-gray-600">{r.user.address}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
