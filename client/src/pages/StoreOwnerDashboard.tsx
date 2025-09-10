import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type Rating = {
  value: number;
  user: { id: number; name: string; email: string };
};

type Store = {
  id: number;
  name: string;
  address: string;
  averageRating: string;
  ratings: Rating[];
};

export default function StoreOwnerDashboard() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/owner/dashboard", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        setStores(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-center py-8">Loading...</p>;

  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Store Owner Dashboard</h1>

      {stores.length === 0 ? (
        <p>You don’t own any stores yet.</p>
      ) : (
        stores.map((store) => (
          <div
            key={store.id}
            className="bg-white rounded-xl shadow-md p-6 mb-6"
          >
            <h2 className="text-xl font-semibold mb-2">{store.name}</h2>
            <p className="text-gray-600 mb-2">{store.address}</p>
            <p className="font-medium mb-4">
              Average Rating:{" "}
              <span className="text-yellow-500">{store.averageRating}</span>
            </p>

            <h3 className="font-semibold mb-2">User Ratings:</h3>
            {store.ratings.length === 0 ? (
              <p className="text-gray-500">No ratings yet.</p>
            ) : (
              <ul className="divide-y">
                {store.ratings.map((r) => (
                  <li key={r.user.id} className="py-2 flex justify-between">
                    <span>
                      {r.user.name} ({r.user.email})
                    </span>
                    <span className="text-yellow-500">★ {r.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))
      )}

      <div className="mt-8">
        <Link
          to="/update-password"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Update Password
        </Link>
      </div>
    </div>
  );
}
