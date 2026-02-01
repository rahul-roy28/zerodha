import { useEffect, useState } from 'react';
import { getOrders, cancelOrder } from '../../api/orderApi';

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await getOrders();
            setOrders(data.data.orders);
        } catch (err) {
            setError('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (orderId) => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        try {
            await cancelOrder(orderId);
            fetchOrders(); // Refresh list
        } catch (err) {
            alert('Failed to cancel order: ' + (err.response?.data?.message || err.message));
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading orders...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm">
            <h1 className="mb-4 text-2xl font-light text-gray-700">Orders ({orders.length})</h1>
            <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm text-gray-600">
                    <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                        <tr>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Instrument</th>
                            <th className="px-4 py-3">Product</th>
                            <th className="px-4 py-3 text-right">Qty.</th>
                            <th className="px-4 py-3 text-right">Price</th>
                            <th className="px-4 py-3 text-right">Status</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                                    No orders found
                                </td>
                            </tr>
                        ) : (
                            orders.map(order => {
                                const isBuy = order.orderType === 'BUY';
                                return (
                                    <tr key={order._id} className="border-b hover:bg-gray-50">
                                        <td className="px-4 py-3 text-gray-500 text-xs">
                                            {new Date(order.createdAt).toLocaleString()}
                                        </td>
                                        <td className={`px-4 py-3 font-semibold ${isBuy ? 'text-blue-500' : 'text-orange-500'}`}>
                                            {order.orderType}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-gray-700">{order.instrument.symbol}</td>
                                        <td className="px-4 py-3 text-xs uppercase">{order.productType} / {order.orderMode}</td>
                                        <td className="px-4 py-3 text-right">
                                            {order.filledQuantity}/{order.quantity}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {order.averagePrice > 0 ? order.averagePrice.toFixed(2) : order.price.toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <span className={`px-2 py-1 rounded text-xs font-bold 
                                    ${order.status === 'EXECUTED' ? 'bg-green-100 text-green-700' :
                                                    order.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                                        order.status === 'CANCELLED' ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {order.status === 'PENDING' && (
                                                <button
                                                    onClick={() => handleCancel(order._id)}
                                                    className="text-xs text-blue-500 hover:text-blue-700 font-semibold border px-2 py-1 rounded hover:bg-blue-50"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrdersPage;
