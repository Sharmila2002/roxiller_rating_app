import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Store = {
    id: number;
    name: string;
    email: string;
    address: string;
    avgRating: number;
};

export default function AdminStoresPage() {
    const [stores, setStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);

    const [newStore, setNewStore] = useState({
        name: "",
        email: "",
        address: "",
    });
    const navigate = useNavigate();

    // Fetch stores
    const fetchStores = async () => {
        try {
            const res = await fetch(`http://localhost:3000/admin/stores`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setStores(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStores();
    }, []);

    // Handle Add Store
    const handleAddStore = async () => {
        try {
            const res = await fetch(`http://localhost:3000/admin/stores`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify(newStore),
            });

            if (res.ok) {
                setShowAddModal(false);
                setNewStore({ name: "", email: "", address: "" });
                fetchStores();
            } else {
                alert("Failed to add store");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredStores = stores.filter(
        (s) =>
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.address.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Store Management</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    + Add Store
                </button>
            </div>

            {/* Search */}
            <input
                type="text"
                placeholder="Search by name or address"
                className="w-full border p-2 rounded-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {/* Store List */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">Name</th>
                            <th className="p-3 text-left">Email</th>
                            <th className="p-3 text-left">Address</th>
                            <th className="p-3 text-left">Avg Rating</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStores.map((store) => (
                            <tr key={store.id} className="border-t hover:bg-gray-50">
                                <td className="p-3">{store.name}</td>
                                <td className="p-3">{store.email}</td>
                                <td className="p-3">{store.address}</td>
                                <td className="p-3 text-yellow-500">
                                    ⭐ {store.avgRating?.toFixed(1) || "N/A"}
                                </td>
                                <td className="p-3">
                                    <button
                                        onClick={() => navigate(`/admin/store/${store.id}`)}
                                        className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Store Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <div className="bg-white p-6 rounded-xl shadow-lg w-96">
                        <h2 className="text-xl font-bold mb-4">Add Store</h2>

                        <input
                            type="text"
                            placeholder="Store Name"
                            className="w-full border p-2 mb-3 rounded-lg"
                            value={newStore.name}
                            onChange={(e) =>
                                setNewStore({ ...newStore, name: e.target.value })
                            }
                        />
                        <input
                            type="email"
                            placeholder="Store Email"
                            className="w-full border p-2 mb-3 rounded-lg"
                            value={newStore.email}
                            onChange={(e) =>
                                setNewStore({ ...newStore, email: e.target.value })
                            }
                        />
                        <textarea
                            placeholder="Store Address"
                            className="w-full border p-2 mb-3 rounded-lg"
                            value={newStore.address}
                            onChange={(e) =>
                                setNewStore({ ...newStore, address: e.target.value })
                            }
                        />

                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 bg-gray-300 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddStore}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
