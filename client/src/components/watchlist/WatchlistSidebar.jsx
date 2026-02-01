import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchWatchlists,
    fetchInstruments,
    addItem,
    removeItem,
    setSelectedWatchlistIndex,
    selectWatchlists,
    selectSelectedWatchlistIndex,
    selectCurrentWatchlist,
    selectAllInstruments
} from '../../features/marketSlice';
import OrderWindow from '../orders/OrderWindow';

const WatchlistSidebar = () => {
    const dispatch = useDispatch();
    const watchlists = useSelector(selectWatchlists);
    const selectedIndex = useSelector(selectSelectedWatchlistIndex);
    const currentWatchlist = useSelector(selectCurrentWatchlist);
    const allInstruments = useSelector(selectAllInstruments);

    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [orderModal, setOrderModal] = useState({ isOpen: false, instrument: null, type: 'BUY' });

    useEffect(() => {
        dispatch(fetchWatchlists());
        dispatch(fetchInstruments());
    }, [dispatch]);

    useEffect(() => {
        if (searchTerm.trim() !== '') {
            const results = allInstruments.filter(inst =>
                inst.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                inst.name.toLowerCase().includes(searchTerm.toLowerCase())
            ).slice(0, 10);
            setSearchResults(results);
        } else {
            setSearchResults([]);
        }
    }, [searchTerm, allInstruments]);

    const handleSearchSelect = async (instrumentId) => {
        if (!currentWatchlist) return;
        await dispatch(addItem({ watchlistId: currentWatchlist._id, instrumentId }));
        setSearchTerm('');
    };

    const handleRemove = async (e, instrumentId) => {
        e.stopPropagation();
        if (!currentWatchlist) return;
        if (window.confirm('Remove from watchlist?')) {
            await dispatch(removeItem({ watchlistId: currentWatchlist._id, instrumentId }));
        }
    };

    const handleOpenOrder = (e, instrument, type) => {
        e.stopPropagation();
        setOrderModal({ isOpen: true, instrument, type });
    };

    if (!watchlists || watchlists.length === 0) return <div className="w-96 bg-white border-r p-4">Loading Watchlist...</div>;

    return (
        <aside className="w-96 flex flex-col border-r border-gray-200 bg-white h-full shadow-sm relative">
            {/* Search Bar */}
            <div className="p-3 border-b border-gray-100 relative z-20">
                <div className="flex items-center border rounded bg-gray-50 px-2">
                    <span className="text-gray-400">🔍</span>
                    <input
                        type="text"
                        placeholder="Search & Add"
                        className="w-full bg-transparent p-2 text-sm focus:outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {/* Search Results Dropdown */}
                {searchTerm && (
                    <div className="absolute top-12 left-0 w-full bg-white border shadow-lg max-h-60 overflow-auto z-30">
                        {searchResults.length === 0 ? (
                            <div className="p-3 text-sm text-gray-500 text-center">No results found</div>
                        ) : (
                            searchResults.map(inst => (
                                <div
                                    key={inst._id}
                                    className="p-2 hover:bg-gray-100 cursor-pointer flex justify-between items-center text-sm"
                                    onClick={() => handleSearchSelect(inst._id)}
                                >
                                    <span className="font-semibold">{inst.symbol}</span>
                                    <span className="text-xs text-gray-500">{inst.exchange}</span>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Watchlist Items */}
            <div className="flex-1 overflow-y-auto z-10">
                {currentWatchlist?.instruments.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">
                        Use the search bar to add instruments.
                    </div>
                ) : (
                    currentWatchlist?.instruments.map(inst => {
                        const isUp = inst.percentChange >= 0;
                        const colorClass = isUp ? 'text-green-500' : 'text-red-500';

                        return (
                            <div key={inst._id} className="group flex items-center justify-between p-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors relative">
                                {/* Actions Overlay (Hidden by default, shown on hover group) */}
                                <div className="absolute inset-0 bg-gray-100 hidden group-hover:flex items-center justify-end px-4 gap-2 opacity-95">
                                    <button
                                        onClick={(e) => handleOpenOrder(e, inst, 'BUY')}
                                        className="bg-blue-500 text-white rounded px-3 py-1 text-xs font-bold hover:bg-blue-600"
                                    >B</button>
                                    <button
                                        onClick={(e) => handleOpenOrder(e, inst, 'SELL')}
                                        className="bg-orange-500 text-white rounded px-3 py-1 text-xs font-bold hover:bg-orange-600"
                                    >S</button>
                                    <button
                                        onClick={(e) => handleRemove(e, inst._id)}
                                        className="text-gray-400 hover:text-red-500 px-2"
                                    >🗑</button>
                                </div>

                                {/* Symbol Info */}
                                <div className="w-1/2">
                                    <div className={`text-sm font-semibold ${isUp ? 'text-green-600' : 'text-red-600'}`}>{inst.symbol}</div>
                                    <div className="text-xs text-gray-400">{inst.exchange}</div>
                                </div>

                                {/* Price Info */}
                                <div className="text-right w-1/2 group-hover:invisible">
                                    <div className={`text-sm font-bold ${colorClass}`}>
                                        {inst.lastPrice.toFixed(2)}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {inst.percentChange}%
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Pagination / Tabs */}
            <div className="flex border-t border-gray-200 text-sm font-medium">
                {watchlists.map((wl, idx) => (
                    <button
                        key={wl._id}
                        onClick={() => dispatch(setSelectedWatchlistIndex(idx))}
                        className={`flex-1 py-3 text-center border-r last:border-r-0 hover:bg-gray-50 ${idx === selectedIndex ? 'bg-white border-t-2 border-t-orange-500 text-orange-600 font-bold' : 'bg-gray-100 text-gray-500'
                            }`}
                    >
                        {idx + 1}
                    </button>
                ))}
            </div>

            {/* Order Modal */}
            <OrderWindow
                isOpen={orderModal.isOpen}
                onClose={() => setOrderModal({ ...orderModal, isOpen: false })}
                instrument={orderModal.instrument}
                defaultOrderType={orderModal.type}
            />
        </aside>
    );
};

export default WatchlistSidebar;
