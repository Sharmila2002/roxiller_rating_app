import { useEffect, useState } from "react";

type User = {
    id: number;
    name: string;
    email: string;
    address: string;
    role: string;
};

export default function AdminUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [filters, setFilters] = useState({
        name: "",
        email: "",
        role: "",
        address: ""
    });
    const [loading, setLoading] = useState(true);

    // Fetch users with filters
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(filters as any);
            const res = await fetch(`http://localhost:3000/admin/users?${params}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-md grid grid-cols-1 md:grid-cols-4 gap-4">
                <input
                    type="text"
                    placeholder="Search Name"
                    className="border rounded-lg px-3 py-2"
                    value={filters.name}
                    onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                />
                <input
                    type="text"
                    placeholder="Search Email"
                    className="border rounded-lg px-3 py-2"
                    value={filters.email}
                    onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                />
                <select
                    className="border rounded-lg px-3 py-2"
                    value={filters.role}
                    onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                >
                    <option value="">All Roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="OWNER">Owner</option>
                    <option value="USER">User</option>
                </select>
                <button
                    onClick={fetchUsers}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    Apply
                </button>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto bg-white rounded-xl shadow-md">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 text-gray-700">
                            <th className="p-3 border-b">ID</th>
                            <th className="p-3 border-b">Name</th>
                            <th className="p-3 border-b">Email</th>
                            <th className="p-3 border-b">Role</th>
                            <th className="p-3 border-b">Address</th>
                            <th className="p-3 border-b">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="text-center py-6">Loading...</td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="text-center py-6">No users found</td>
                            </tr>
                        ) : (
                            users.map((u) => (
                                <tr key={u.id} className="hover:bg-gray-50">
                                    <td className="p-3 border-b">{u.id}</td>
                                    <td className="p-3 border-b">{u.name}</td>
                                    <td className="p-3 border-b">{u.email}</td>
                                    <td className="p-3 border-b">{u.role}</td>
                                    <td className="p-3 border-b">{u.address}</td>
                                    <td className="p-3 border-b">
                                        <button
                                            onClick={() => alert(`View details of ${u.name}`)}
                                            className="text-blue-600 hover:underline"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
