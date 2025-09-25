import { useCallback, useEffect, useMemo, useState } from "react";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [open, setOpen] = useState(false);

  const debounce = function (callback, delay) {
    let timerId;
    return (...args) => {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => callback(...args), delay);
    };
  };

  const getData = useCallback(async function (q) {
    const text = q.trim();
    if (!text) {
      setResults([]);
      return;
    }

    const API_URL = `http://localhost:3333/products?search=${text}`;
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Dati non disponibili`);
      }
      const data = await response.json();
      setResults(Array.isArray(data) ? data : []);
      console.log(data);
    } catch {
      setResults([]);
    }
  }, []);

  const debouncedGetData = useMemo(() => debounce(getData, 500), [getData]);

  useEffect(() => {
    if (!open) return;
    debouncedGetData(query);
  }, [query, open, debouncedGetData]);

  const handleSelect = (product) => {
    setOpen(false);
    setResults([]);
    setQuery(product.name);
    getProductDetails(product.id);
  };

  const getProductDetails = useCallback(async function (id) {
    if (!id) return;
    try {
      setSelectedProduct(null);
      const API_URL_PRODUCT = `http://localhost:3333/products/${id}`;
      const res = await fetch(API_URL_PRODUCT);
      if (!res.ok) {
        throw new Error(`Dettagli del prodotto con id ${id} non disponibili`);
      }
      const data = await res.json();
      console.log(data);

      setSelectedProduct(data);
    } catch (error) {
      console.error(error);
      setSelectedProduct(null);
    }
  }, []);

  return (
    <div className="search-container">
      <input
        className="search-input"
        type="text"
        value={query}
        placeholder="Cerca un prodotto"
        onChange={(e) => {
          const v = e.target.value;
          setQuery(v);
          const hasText = v.trim() !== "";
          setOpen(hasText);
          if (!hasText) {
            setResults([]);
            setSelectedProduct(null);
          }
        }}
        autoComplete="off"
      />
      {query.trim() !== "" && results.length > 0 && (
        <ul className="suggestions">
          {results.map((product) => (
            <li className="suggestion-item" key={product.id} onMouseDown={() => handleSelect(product)}>
              {product.name}
            </li>
          ))}
        </ul>
      )}
      {selectedProduct && (
        <div className="product-details">
          <div className="product-info">
            <h3 className="product-title">{selectedProduct.name}</h3>
            {selectedProduct.brand && <p className="product-title">{selectedProduct.brand}</p>}
            {selectedProduct.description && <p className="product-desc">{selectedProduct.description}</p>}
            {selectedProduct.image && <img className="product-thumb" src={selectedProduct.image} alt={selectedProduct.name} />}
            {selectedProduct.connectivity && <p className="product-desc">{selectedProduct.connectivity}</p>}
            {selectedProduct.price != null && <div className="product-price">{selectedProduct.price}€</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
