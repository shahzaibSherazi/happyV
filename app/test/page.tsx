'use client';

import { useState, useEffect } from 'react';
import apiService from '../../lib/api';

export default function TestPage() {
  const [backendStatus, setBackendStatus] = useState('Checking...');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Test backend connection when page loads
  useEffect(() => {
    testBackendConnection();
  }, []);

  const testBackendConnection = async () => {
    try {
      const response = await apiService.healthCheck();
      setBackendStatus('✅ Backend Connected Successfully!');
      console.log('Backend response:', response);
    } catch (error) {
      setBackendStatus('❌ Backend Connection Failed');
      console.error('Backend error:', error);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiService.getAllPurchasedOrders();
      setOrders(response.data || []);
      console.log('Orders fetched:', response);
    } catch (error) {
      setError('Failed to fetch orders: ' + error.message);
      console.error('Fetch orders error:', error);
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiService.login('admin@happyv.com', 'admin123');
      alert('Login successful! Check console for details.');
      console.log('Login response:', response);
    } catch (error) {
      setError('Login failed: ' + error.message);
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🧪 Backend Connection Test</h1>
      
      {/* Backend Status */}
      <div style={{ 
        padding: '15px', 
        margin: '10px 0', 
        backgroundColor: '#f5f5f5', 
        borderRadius: '5px' 
      }}>
        <h3>Backend Status:</h3>
        <p style={{ fontSize: '18px', fontWeight: 'bold' }}>{backendStatus}</p>
        <button 
          onClick={testBackendConnection}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test Connection Again
        </button>
      </div>

      {/* Test Login */}
      <div style={{ 
        padding: '15px', 
        margin: '10px 0', 
        backgroundColor: '#e8f4f8', 
        borderRadius: '5px' 
      }}>
        <h3>Test Admin Login:</h3>
        <p>This will test logging in with the default admin account</p>
        <button 
          onClick={testLogin}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'Testing...' : 'Test Login (admin@happyv.com)'}
        </button>
      </div>

      {/* Fetch Orders */}
      <div style={{ 
        padding: '15px', 
        margin: '10px 0', 
        backgroundColor: '#fff3cd', 
        borderRadius: '5px' 
      }}>
        <h3>Test Data Fetching:</h3>
        <p>This will fetch purchased orders from your database</p>
        <button 
          onClick={fetchOrders}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ffc107',
            color: 'black',
            border: 'none',
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'Fetching...' : 'Fetch Orders'}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          padding: '15px', 
          margin: '10px 0', 
          backgroundColor: '#f8d7da', 
          color: '#721c24',
          borderRadius: '5px' 
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Orders Display */}
      {orders.length > 0 && (
        <div style={{ 
          padding: '15px', 
          margin: '10px 0', 
          backgroundColor: '#d4edda', 
          borderRadius: '5px' 
        }}>
          <h3>📦 Purchased Orders ({orders.length} found):</h3>
          <div style={{ maxHeight: '300px', overflow: 'auto' }}>
            {orders.map((order, index) => (
              <div key={order.id || index} style={{ 
                padding: '10px', 
                margin: '5px 0', 
                backgroundColor: 'white', 
                borderRadius: '3px',
                border: '1px solid #ccc'
              }}>
                <strong>Order #{order.order_number || order.id}</strong><br />
                Customer: {order.customer_name}<br />
                Product: {order.product_name}<br />
                Amount: ${order.total_amount}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div style={{ 
        padding: '15px', 
        margin: '20px 0', 
        backgroundColor: '#e2e3e5', 
        borderRadius: '5px' 
      }}>
        <h3>📝 Instructions:</h3>
        <ol>
          <li>First, make sure your backend is running on port 5000</li>
          <li>Test the backend connection</li>
          <li>Try the admin login</li>
          <li>Fetch some orders from the database</li>
          <li>Open browser console (F12) to see detailed responses</li>
        </ol>
        <p><strong>Next:</strong> Once this works, we'll build a proper login page!</p>
      </div>
    </div>
  );
}
