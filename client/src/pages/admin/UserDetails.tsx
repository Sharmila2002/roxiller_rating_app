import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

type StoreRating = {
  storeId: number;
  storeName: string;
  rating: number;
};

type UserDetails = {
  id: number;
  name: string;
  email: string;
  address: string;
  role: string;
  stores?: { id: number; name: string; address: string; ratings: number }[];
  ratings?: StoreRating[];
};

export default function UserDetailsPage() {
  const { id } = useParams(); // /admin/users/:id
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`http://localhost:3000/admin/users/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  if (loading) return <p className="p-6">Loading...</p>;
  if (!user) return <p className="p-6">User not found</p>;

  return (
    <div className="space-y-6">
      <Link to="/admin/users" className="text-blue-600 hover:underline">
        ← Back to Users
      </Link>

      <h1 className="text-2xl font-bold text-gray-800">User Details</h1>

      {/* User Info */}
      <div className="bg-white p-4 rounded-xl shadow-md">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <p><strong>Address:</strong> {user.address}</p>
      </div>

      {/* If Store Owner */}
      {user.role === "OWNER" && user.stores && (
        <div className="bg-white p-4 rounded-xl shadow-md">
          <h2 className="text-xl font-semibold mb-3">Owned Stores</h2>
          {user.stores.length === 0 ? (
            <p>No stores owned.</p>
          ) : (
            <ul className="list-disc pl-6 space-y-2">
              {user.stores.map((s) => (
                <li key={s.id}>
                  <strong>{s.name}</strong> – {s.address}  
                  <span className="ml-2 text-yellow-500">⭐ {s.ratings.toFixed(1)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* If Normal User */}
      {user.role === "USER" && user.ratings && (
        <div className="bg-white p-4 rounded-xl shadow-md">
          <h2 className="text-xl font-semibold mb-3">Ratings Given</h2>
          {user.ratings.length === 0 ? (
            <p>No ratings submitted.</p>
          ) : (
            <ul className="list-disc pl-6 space-y-2">
              {user.ratings.map((r, i) => (
                <li key={i}>
                  Rated <strong>{r.storeName}</strong>: ⭐ {r.rating}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
