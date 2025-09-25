import { useCallback, useEffect, useState } from "react";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const getData = useCallback(async function (q) {
    const text = q.trim();
    if (!text) {
      setResults([]);
      return;
    }

    const API_URL = `http://localhost:3333/products?search=${query}`;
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

  useEffect(() => {
    getData(query);
  }, [query, getData]);

  return (
    <div className="search-container">
      <input className="search-input" type="text" value={query} placeholder="Cerca un prodotto" onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
      {query.trim() !== "" && results.length > 0 && (
        <ul className="suggestions">
          {results.map((product) => (
            <li
              className="suggestion-item"
              key={product.id}
            >
              {product.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
