import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser } from '../features/authSlice';
import { logoutUser } from '../api/authApi';
import WatchlistSidebar from '../components/watchlist/WatchlistSidebar';

const DashboardLayout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector(selectCurrentUser);

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (e) {
            console.error(e);
        }
        dispatch(logOut());
        navigate('/login');
    };

    return (
        <div className="flex h-screen flex-col bg-gray-100 overflow-hidden">
            {/* Header */}
            <header className="flex h-16 items-center justify-between bg-white px-6 shadow-sm z-10 border-b border-gray-200">
                <div className="flex items-center gap-12">
                    <Link to="/dashboard" className="text-xl font-bold text-orange-600 tracking-tight">
                        Zerodha
                    </Link>
                    <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                        <Link to="/dashboard" className="hover:text-orange-600">Dashboard</Link>
                        <Link to="/dashboard/orders" className="hover:text-orange-600">Orders</Link>
                        <Link to="/dashboard/holdings" className="hover:text-orange-600">Holdings</Link>
                        <Link to="/dashboard/positions" className="hover:text-orange-600">Positions</Link>
                        <Link to="/dashboard/funds" className="hover:text-orange-600">Funds</Link>
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-sm font-semibold text-gray-700">{user?.name}</span>
                        <span className="text-xs text-gray-400">{user?.email}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-xs text-red-500 hover:text-red-700 font-semibold border border-red-100 px-2 py-1 rounded bg-red-50"
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Container */}
            <div className="flex flex-1 overflow-hidden">
                {/* Market Watch Sidebar */}
                <WatchlistSidebar />

                {/* Content Area */}
                <main className="flex-1 overflow-auto p-6 bg-gray-50">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
