import { useEffect, useState } from 'react';
import { getPositions } from '../../api/portfolioApi';
import OrderWindow from '../../components/orders/OrderWindow';

const PositionsPage = () => {
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [orderModal, setOrderModal] = useState({ isOpen: false, instrument: null, type: 'BUY' });

    useEffect(() => {
        fetchPositions();
    }, []);

    const fetchPositions = async () => {
        try {
            const data = await getPositions();
            setPositions(data.data.positions);
        } catch (err) {
            setError('Failed to fetch positions');
        } finally {
            setLoading(false);
        }
    };

    const handleOrder = (instrument, type) => {
        setOrderModal({ isOpen: true, instrument, type });
    };

    const handleModalClose = () => {
        setOrderModal({ ...orderModal, isOpen: false });
        fetchPositions();
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading positions...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    const totalPnl = positions.reduce((acc, p) => {
        const pnl = (p.sellValue - p.buyValue) + (p.instrument ? (p.netQty * p.instrument.lastPrice) : 0);
        return acc + pnl;
    }, 0);

    return (
        <div className="flex flex-col gap-6">
            <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm">
                <h1 className="mb-4 text-2xl font-light text-gray-700">Positions ({positions.length})</h1>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm text-gray-600">
                        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">Product</th>
                                <th className="px-4 py-3">Instrument</th>
                                <th className="px-4 py-3 text-right">Qty.</th>
                                <th className="px-4 py-3 text-right">Avg.</th>
                                <th className="px-4 py-3 text-right">LTP</th>
                                <th className="px-4 py-3 text-right">P&L</th>
                                <th className="px-4 py-3 text-right">Chg.</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {positions.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                                        No open positions
                                    </td>
                                </tr>
                            ) : (
                                positions.map(p => {
                                    const ltp = p.instrument.lastPrice;
                                    const pnl = (p.sellValue - p.buyValue) + (p.netQty * ltp);
                                    const pnlColor = pnl >= 0 ? 'text-green-500' : 'text-red-500';
                                    const isLong = p.netQty >= 0;

                                    return (
                                        <tr key={p._id} className="border-b hover:bg-gray-50 group">
                                            <td className="px-4 py-3 text-xs uppercase bg-gray-100 rounded text-gray-600 w-min px-2 py-0.5">{p.productType}</td>
                                            <td className="px-4 py-3 text-blue-500 font-semibold">{p.instrument.symbol}</td>
                                            <td className={`px-4 py-3 text-right ${p.netQty > 0 ? 'text-blue-500' : p.netQty < 0 ? 'text-orange-500' : 'text-gray-500'}`}>
                                                {p.netQty}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {(p.netQty > 0 ? p.buyAvg : p.sellAvg).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-red-500">{ltp.toFixed(2)}</td>
                                            <td className={`px-4 py-3 text-right ${pnlColor} font-semibold`}>{pnl.toFixed(2)}</td>
                                            <td className={`px-4 py-3 text-right ${pnlColor}`}>{p.instrument.percentChange}%</td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleOrder(p.instrument, isLong ? 'BUY' : 'SELL')}
                                                        className="bg-blue-500 text-white px-3 py-1 rounded-sm text-xs font-bold hover:bg-blue-600"
                                                    >
                                                        Add
                                                    </button>
                                                    <button
                                                        onClick={() => handleOrder(p.instrument, isLong ? 'SELL' : 'BUY')}
                                                        className="bg-orange-500 text-white px-3 py-1 rounded-sm text-xs font-bold hover:bg-orange-600"
                                                    >
                                                        Exit
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Day's P&L Summary */}
            <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm text-center">
                <div className="text-gray-500 mb-2">Total P&L</div>
                <div className={`text-3xl font-light ${totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {totalPnl >= 0 ? '+' : ''}{totalPnl.toFixed(2)}
                </div>
            </div>

            <OrderWindow
                isOpen={orderModal.isOpen}
                onClose={handleModalClose}
                instrument={orderModal.instrument}
                defaultOrderType={orderModal.type}
            />
        </div>
    );
};

export default PositionsPage;
