import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  avgRating: number | null;
}

export default function StoreListPage() {
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    fetch("/user/stores")
      .then((res) => res.json())
      .then(setStores);
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Browse Stores</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => (
          <Link
            to={`/stores/${store.id}`}
            key={store.id}
            className="border rounded-xl p-4 shadow hover:shadow-lg transition"
          >
            <h2 className="text-lg font-semibold">{store.name}</h2>
            <p className="text-sm text-gray-600">{store.email}</p>
            <p className="text-sm text-gray-600">{store.address}</p>
            <p className="mt-2 font-medium">
              ⭐ {store.avgRating ? store.avgRating.toFixed(1) : "No ratings"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
