import { useEffect, useState } from "react";

type Stats = {
  users: number;
  stores: number;
  ratings: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ users: 0, stores: 0, ratings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Replace with actual API call
    async function fetchStats() {
      try {
        const res = await fetch("http://localhost:3000/admin/stats", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) return <p className="text-center mt-20">Loading dashboard...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-lg font-semibold text-gray-700">Total Users</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.users}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-lg font-semibold text-gray-700">Total Stores</h2>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.stores}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-lg font-semibold text-gray-700">Total Ratings</h2>
          <p className="text-3xl font-bold text-purple-600 mt-2">{stats.ratings}</p>
        </div>
      </div>
    </div>
  );
}
