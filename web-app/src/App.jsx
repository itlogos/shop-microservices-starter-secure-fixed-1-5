import React, { useEffect, useState } from 'react'
import Keycloak from 'keycloak-js'

const kc = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8085',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'shop',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT || 'frontend'
})

export default function App(){
  const [token, setToken] = useState(null)
  const [products, setProducts] = useState([])

  useEffect(()=>{
    kc.init({ onLoad: 'login-required' }).then(auth => {
      if(auth){ setToken(kc.token); fetchProducts(kc.token); }
    })
  }, [])

  async function fetchProducts(tok){
    const res = await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:8080') + '/store/api/products', {
      headers: { 'Authorization': 'Bearer ' + tok }
    })
    setProducts(await res.json())
  }

  async function reserve(id){
    await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:8080') + `/store/api/products/${id}/reserve?qty=1`, {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token }
    })
    await fetchProducts(token)
    alert('Reserved 1 item')
  }

  return (
    <div style={{fontFamily:'sans-serif', maxWidth:900, margin:'30px auto'}}>
      <h1>Shop</h1>
      <button onClick={()=>kc.logout()}>Logout</button>
      <h2>Products</h2>
      <table border="1" cellPadding="6">
        <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Qty</th><th></th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td><td>{p.name}</td><td>{p.price}</td><td>{p.quantity}</td>
              <td><button onClick={()=>reserve(p.id)} disabled={p.quantity<1}>Reserve</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
