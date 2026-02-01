import { useEffect, useState } from 'react';
import { getHoldings } from '../../api/portfolioApi';
import OrderWindow from '../../components/orders/OrderWindow';

const HoldingsPage = () => {
    const [holdings, setHoldings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal State
    const [orderModal, setOrderModal] = useState({ isOpen: false, instrument: null, type: 'BUY' });

    useEffect(() => {
        fetchHoldings();
    }, []);

    const fetchHoldings = async () => {
        try {
            const data = await getHoldings();
            setHoldings(data.data.holdings);
        } catch (err) {
            setError('Failed to fetch holdings');
        } finally {
            setLoading(false);
        }
    };

    const handleOrder = (instrument, type) => {
        setOrderModal({ isOpen: true, instrument, type });
    };

    const handleModalClose = () => {
        setOrderModal({ ...orderModal, isOpen: false });
        // Optional: Refresh holdings after order? 
        // Usually orders take time to execute or are instant. 
        // If instant, we should refresh.
        fetchHoldings();
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading holdings...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    const totalCurrentValue = holdings.reduce((acc, h) => acc + (h.qty * h.instrument.lastPrice), 0);
    const totalInvestment = holdings.reduce((acc, h) => acc + (h.qty * h.avgCost), 0);
    const totalPnl = totalCurrentValue - totalInvestment;

    return (
        <div className="flex flex-col gap-6">
            <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm">
                <h1 className="mb-4 text-2xl font-light text-gray-700">Holdings ({holdings.length})</h1>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm text-gray-600">
                        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">Instrument</th>
                                <th className="px-4 py-3 text-right">Qty.</th>
                                <th className="px-4 py-3 text-right">Avg. Cost</th>
                                <th className="px-4 py-3 text-right">LTP</th>
                                <th className="px-4 py-3 text-right">Cur. Val</th>
                                <th className="px-4 py-3 text-right">P&L</th>
                                <th className="px-4 py-3 text-right">Net Chg.</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {holdings.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                                        No holdings found
                                    </td>
                                </tr>
                            ) : (
                                holdings.map(h => {
                                    const curVal = h.qty * h.instrument.lastPrice;
                                    const pnl = curVal - (h.qty * h.avgCost);
                                    const netChg = ((pnl / (h.qty * h.avgCost)) * 100).toFixed(2);
                                    const pnlColor = pnl >= 0 ? 'text-green-500' : 'text-red-500';

                                    return (
                                        <tr key={h._id} className="border-b hover:bg-gray-50 group">
                                            <td className="px-4 py-3 text-gray-500">{h.instrument.symbol}</td>
                                            <td className="px-4 py-3 text-right">{h.qty}</td>
                                            <td className="px-4 py-3 text-right">{h.avgCost.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-right">{h.instrument.lastPrice.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-right">{curVal.toFixed(2)}</td>
                                            <td className={`px-4 py-3 text-right ${pnlColor}`}>{pnl.toFixed(2)}</td>
                                            <td className={`px-4 py-3 text-right ${pnlColor}`}>{netChg}%</td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleOrder(h.instrument, 'BUY')}
                                                        className="bg-blue-500 text-white px-3 py-1 rounded-sm text-xs font-bold hover:bg-blue-600"
                                                    >
                                                        Add
                                                    </button>
                                                    <button
                                                        onClick={() => handleOrder(h.instrument, 'SELL')}
                                                        className="bg-orange-500 text-white px-3 py-1 rounded-sm text-xs font-bold hover:bg-orange-600"
                                                    >
                                                        Exit
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Portfolio Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm text-center">
                    <div className="text-gray-500 mb-1">Total Investment</div>
                    <div className="text-2xl font-semibold">₹ {totalInvestment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                </div>
                <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm text-center">
                    <div className="text-gray-500 mb-1">Current Value</div>
                    <div className="text-2xl font-semibold">₹ {totalCurrentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className={`text-sm mt-2 ${totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        P&L: {totalPnl.toFixed(2)} ({((totalPnl / totalInvestment) * 100 || 0).toFixed(2)}%)
                    </div>
                </div>
            </div>

            {/* Order Window Modal */}
            <OrderWindow
                isOpen={orderModal.isOpen}
                onClose={handleModalClose}
                instrument={orderModal.instrument}
                defaultOrderType={orderModal.type}
            />
        </div>
    );
};

export default HoldingsPage;
