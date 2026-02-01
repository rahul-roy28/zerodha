const FundsPage = () => {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-sm">
                <h1 className="mb-6 text-xl font-light text-gray-700 flex items-center justify-between">
                    <span>Equity</span>
                    <span className="text-sm font-bold text-blue-500">₹ 100,000.00</span>
                </h1>

                <div className="space-y-4 text-sm">
                    <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-500">Available margin</span>
                        <span className="font-semibold text-2xl text-blue-600">₹ 100,000.00</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Used margin</span>
                        <span>₹ 0.00</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Available cash</span>
                        <span>₹ 100,000.00</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Opening Balance</span>
                        <span>₹ 100,000.00</span>
                    </div>
                </div>

                <div className="mt-8 flex gap-4">
                    <button className="flex-1 rounded bg-blue-600 py-3 text-white font-bold hover:bg-blue-700">Add funds</button>
                    <button className="flex-1 rounded bg-black py-3 text-white font-bold hover:bg-gray-800">Withdraw</button>
                </div>
            </div>
        </div>
    );
};

export default FundsPage;
