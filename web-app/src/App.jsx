import React, { useEffect, useState } from 'react';
import Keycloak from 'keycloak-js';

const kc = new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8085',
    realm: import.meta.env.VITE_KEYCLOAK_REALM || 'shop',
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT || 'frontend'
});

export default function App() {
    const [token, setToken] = useState(null);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        // 0) Жёстко чистим URL, чтобы убрать все ?code=..., ?error=..., #...
        const cleanUrl = `${window.location.origin}/`; // http://localhost:5173/
        if (window.location.href !== cleanUrl) {
            window.history.replaceState(null, '', cleanUrl);
        }

        console.log('[Auth] init with PKCE S256 + no login iframe', {
            url: import.meta.env.VITE_KEYCLOAK_URL,
            realm: import.meta.env.VITE_KEYCLOAK_REALM,
            client: import.meta.env.VITE_KEYCLOAK_CLIENT
        });

        kc.init({
            onLoad: 'login-required',
            pkceMethod: 'S256',
            checkLoginIframe: false,
            silentCheckSsoRedirectUri: undefined,
            responseMode: 'query',
            flow: 'standard',
            redirectUri: `${window.location.origin}/`  // всегда чистый адрес без query/hash
        })
            .then(authenticated => {
                console.log('[Auth] init resolved, authenticated =', authenticated);
                if (authenticated) {
                    setToken(kc.token);
                    fetchProducts(kc.token);
                    const h = setInterval(() => {
                        kc.updateToken(60).then(ref => { if (ref) setToken(kc.token); })
                            .catch(e => console.error('[Auth] token refresh failed', e));
                    }, 30000);
                    return () => clearInterval(h);
                } else {
                    kc.login();
                }
            })
            .catch(err => console.error('[Auth] init error', err));
    }, []);

    async function fetchProducts(tok) {
        try {
            const res = await fetch(
                (import.meta.env.VITE_API_BASE || 'http://localhost:8080') + '/store/api/products',
                { headers: { Authorization: 'Bearer ' + tok } }
            );
            if (!res.ok) {
                console.error('Error fetching products:', res.status, await res.text());
                return;
            }
            setProducts(await res.json());
        } catch (err) {
            console.error('Fetch products failed:', err);
        }
    }

    async function reserve(id) {
        try {
            await fetch(
                (import.meta.env.VITE_API_BASE || 'http://localhost:8080') + `/store/api/products/${id}/reserve?qty=1`,
                { method: 'POST', headers: { Authorization: 'Bearer ' + token } }
            );
            await fetchProducts(token);
            alert('Reserved 1 item');
        } catch (err) {
            console.error('Reserve failed:', err);
            alert('Error reserving product');
        }
    }

    return (
        <div style={{ fontFamily: 'sans-serif', maxWidth: 900, margin: '30px auto' }}>
            <h1>Shop</h1>
            <button onClick={() => kc.logout()}>Logout</button>

            <h2>Products</h2>
            <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                <tr>
                    <th>ID</th><th>Name</th><th>Price</th><th>Qty</th><th>Action</th>
                </tr>
                </thead>
                <tbody>
                {products.length === 0 && (
                    <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'gray' }}>No products loaded</td>
                    </tr>
                )}
                {products.map(p => (
                    <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.name}</td>
                        <td>{p.price}</td>
                        <td>{p.quantity}</td>
                        <td>
                            <button onClick={() => reserve(p.id)} disabled={p.quantity < 1}>Reserve</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
