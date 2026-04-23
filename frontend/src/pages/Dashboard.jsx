import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        itemName: '',
        description: '',
        type: 'Lost',
        location: '',
        date: '',
        contactInfo: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const getAuthHeaders = () => {
        // user object contains the token
        return {
            headers: {
                Authorization: `Bearer ${user.token}`
            }
        };
    };

    const fetchItems = async () => {
        try {
            const res = await axios.get('/api/items', getAuthHeaders());
            setItems(res.data);
        } catch (error) {
            console.error('Error fetching items', error);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        try {
            if (!searchQuery.trim()) {
                fetchItems();
                return;
            }
            const res = await axios.get(`/api/items/search?name=${searchQuery}`, getAuthHeaders());
            setItems(res.data);
        } catch (error) {
            console.error('Error searching items', error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`/api/items/${editId}`, formData, getAuthHeaders());
                setIsEditing(false);
                setEditId(null);
            } else {
                await axios.post('/api/items', formData, getAuthHeaders());
            }
            
            setFormData({
                itemName: '',
                description: '',
                type: 'Lost',
                location: '',
                date: '',
                contactInfo: ''
            });
            fetchItems();
        } catch (error) {
            console.error('Error saving item', error);
        }
    };

    const handleEdit = (item) => {
        setFormData({
            itemName: item.itemName,
            description: item.description,
            type: item.type,
            location: item.location,
            date: item.date ? item.date.split('T')[0] : '',
            contactInfo: item.contactInfo
        });
        setIsEditing(true);
        setEditId(item._id);
        window.scrollTo(0, 0);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await axios.delete(`/api/items/${id}`, getAuthHeaders());
                fetchItems();
            } catch (error) {
                console.error('Error deleting item', error);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            {/* Navbar */}
            <nav className="bg-indigo-600 text-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-bold">Lost & Found Hub</h1>
                        <div className="flex items-center space-x-4">
                            <span className="hidden sm:block">Welcome, {user?.name}</span>
                            <button
                                onClick={logout}
                                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-semibold transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
                
                {/* Left Sidebar: Add/Edit Form */}
                <div className="md:w-1/3">
                    <div className="bg-white p-6 rounded-xl shadow-md sticky top-6">
                        <h2 className="text-2xl font-semibold mb-4 text-indigo-600">
                            {isEditing ? 'Edit Item' : 'Report an Item'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Item Name</label>
                                <input
                                    type="text"
                                    name="itemName"
                                    value={formData.itemName}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1/2">
                                    <label className="block text-sm font-medium mb-1">Type</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="Lost">Lost</option>
                                        <option value="Found">Found</option>
                                    </select>
                                </div>
                                <div className="w-1/2">
                                    <label className="block text-sm font-medium mb-1">Date</label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Contact Info</label>
                                <input
                                    type="text"
                                    name="contactInfo"
                                    value={formData.contactInfo}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Phone or Email"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-300"
                            >
                                {isEditing ? 'Update Item' : 'Submit Item'}
                            </button>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditId(null);
                                        setFormData({
                                            itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: ''
                                        });
                                    }}
                                    className="w-full mt-2 bg-gray-400 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-500 transition duration-300"
                                >
                                    Cancel
                                </button>
                            )}
                        </form>
                    </div>
                </div>

                {/* Right Area: Search & Display */}
                <div className="md:w-2/3">
                    
                    {/* Search Bar */}
                    <div className="bg-white p-4 rounded-xl shadow-md mb-6 flex">
                        <form onSubmit={handleSearch} className="w-full flex gap-2">
                            <input
                                type="text"
                                placeholder="Search by name or type..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <button
                                type="submit"
                                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Items Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {items.length === 0 ? (
                            <div className="col-span-full text-center py-10 text-gray-500">
                                No items found.
                            </div>
                        ) : (
                            items.map(item => (
                                <div key={item._id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col">
                                    <div className={`px-4 py-2 text-white font-bold text-sm ${item.type === 'Lost' ? 'bg-red-500' : 'bg-green-500'}`}>
                                        {item.type}
                                    </div>
                                    <div className="p-4 flex-grow">
                                        <h3 className="text-xl font-bold mb-2 text-gray-800">{item.itemName}</h3>
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">{item.description}</p>
                                        
                                        <div className="text-sm text-gray-500 space-y-1">
                                            <p><span className="font-semibold text-gray-700">Location:</span> {item.location}</p>
                                            <p><span className="font-semibold text-gray-700">Date:</span> {new Date(item.date).toLocaleDateString()}</p>
                                            <p><span className="font-semibold text-gray-700">Contact:</span> {item.contactInfo}</p>
                                        </div>
                                    </div>
                                    
                                    {/* Action Buttons (Only if owner) */}
                                    {item.userId === user?._id && (
                                        <div className="px-4 py-3 bg-gray-50 border-t flex gap-2 justify-end">
                                            <button 
                                                onClick={() => handleEdit(item)}
                                                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item._id)}
                                                className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </main>
        </div>
    );
}

export default Dashboard;
