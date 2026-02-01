import { useState, useEffect } from 'react';
import { placeOrder } from '../../api/orderApi';

const OrderWindow = ({ isOpen, onClose, instrument, defaultOrderType = 'BUY' }) => {
    const [orderType, setOrderType] = useState(defaultOrderType); // BUY / SELL
    const [productType, setProductType] = useState('MIS'); // MIS / CNC
    const [mode, setMode] = useState('MARKET'); // MARKET / LIMIT
    const [qty, setQty] = useState(1);
    const [price, setPrice] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && instrument) {
            setPrice(instrument.lastPrice);
            setOrderType(defaultOrderType);
            setError(null);
        }
    }, [isOpen, instrument, defaultOrderType]);

    if (!isOpen || !instrument) return null;

    const isBuy = orderType === 'BUY';
    const themeColor = isBuy ? 'blue' : 'orange'; // Tailwind classes need full strings usually, but we use interpolation carefully or style objects. 
    // Tailwind dynamic classes caveat: full class names must exist. We'll use specific logic.
    const bgHeader = isBuy ? 'bg-blue-500' : 'bg-orange-500';
    const btnColor = isBuy ? 'bg-blue-600 hover:bg-blue-700' : 'bg-orange-600 hover:bg-orange-700';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await placeOrder({
                instrumentId: instrument._id,
                orderType,
                productType,
                orderMode: mode,
                quantity: Number(qty),
                price: Number(mode === 'MARKET' ? 0 : price)
            });
            onClose();
            alert('Order Placed Successfully'); // Simple feedback for now
            // Ideally trigger refresh of orders/holdings context
        } catch (err) {
            setError(err.response?.data?.message || 'Order failed');
        } finally {
            setLoading(false);
        }
    };

    const marginRequired = Number(qty) * Number(mode === 'MARKET' ? instrument.lastPrice : price);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-sm overflow-hidden rounded bg-white shadow-xl">
                {/* Header */}
                <div className={`${bgHeader} p-4 text-white flex justify-between items-center`}>
                    <div>
                        <h2 className="text-lg font-bold">{orderType} {instrument.symbol}</h2>
                        <span className="text-xs opacity-90">{instrument.exchange} ₹{instrument.lastPrice}</span>
                    </div>
                    <div className="flex gap-2 text-xs">
                        <label className="cursor-pointer flex items-center gap-1">
                            <input
                                type="radio"
                                name="type"
                                checked={orderType === 'BUY'}
                                onChange={() => setOrderType('BUY')}
                                className="accent-white"
                            /> BUY
                        </label>
                        <label className="cursor-pointer flex items-center gap-1">
                            <input
                                type="radio"
                                name="type"
                                checked={orderType === 'SELL'}
                                onChange={() => setOrderType('SELL')}
                                className="accent-white"
                            /> SELL
                        </label>
                    </div>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-6">
                    {/* Product Type */}
                    <div className="mb-4 flex gap-4 text-sm">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="product"
                                checked={productType === 'MIS'}
                                onChange={() => setProductType('MIS')}
                            />
                            <div>
                                <div className="font-semibold text-gray-700">Intraday</div>
                                <div className="text-xs text-gray-500">MIS</div>
                            </div>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="product"
                                checked={productType === 'CNC'}
                                onChange={() => setProductType('CNC')}
                            />
                            <div>
                                <div className="font-semibold text-gray-700">Longterm</div>
                                <div className="text-xs text-gray-500">CNC</div>
                            </div>
                        </label>
                    </div>

                    {/* Qty & Price */}
                    <div className="mb-4 flex gap-4">
                        <div className="flex-1">
                            <label className="block text-xs text-gray-500 mb-1">Qty</label>
                            <input
                                type="number"
                                min="1"
                                value={qty}
                                onChange={(e) => setQty(e.target.value)}
                                className="w-full rounded border p-2 text-sm focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs text-gray-500 mb-1">Price</label>
                            <input
                                type="number"
                                step="0.05"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                disabled={mode === 'MARKET'}
                                className={`w-full rounded border p-2 text-sm focus:border-blue-500 focus:outline-none ${mode === 'MARKET' ? 'bg-gray-100 text-gray-400' : ''}`}
                            />
                        </div>
                    </div>

                    {/* Order Mode */}
                    <div className="mb-6 flex gap-4 text-sm">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="mode"
                                checked={mode === 'MARKET'}
                                onChange={() => setMode('MARKET')}
                            /> Market
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="mode"
                                checked={mode === 'LIMIT'}
                                onChange={() => setMode('LIMIT')}
                            /> Limit
                        </label>
                    </div>

                    {/* Footer Margin Info */}
                    <div className="mb-4 flex justify-between items-center text-xs text-gray-500 bg-gray-50 p-2 rounded">
                        <span>Margin required</span>
                        <span className="font-semibold text-gray-700">₹ {marginRequired.toFixed(2)}</span>
                    </div>

                    {error && <div className="mb-4 text-xs text-red-500 text-center">{error}</div>}

                    {/* Actions */}
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex-1 rounded py-2 font-bold text-white transition-colors disabled:opacity-50 ${btnColor}`}
                        >
                            {loading ? 'Placing...' : orderType}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded border border-gray-300 py-2 font-bold text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OrderWindow;
