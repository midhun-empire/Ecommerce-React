import { useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchProducts, setFilters } from "../redux/slices/productsSlice";
import ProductCard from "../components/ProductCard";

const Home = () => {

  const dispatch = useDispatch();
  const {
    items: products,
    loading,
    filters,
    searchQuery,
  } = useSelector((state) => state.products);
  const { activeCategory } = useSelector((state) => state.categories);



  useEffect(() => {
    dispatch(
      fetchProducts({
        category: activeCategory === "all" ? "" : activeCategory,
      }),
    );
  }, [dispatch, activeCategory]);

  const handleFilterChange = (e) => {
    dispatch(setFilters({ ...filters, [e.target.name]: e.target.value }));
    dispatch(fetchProducts({ ...filters, [e.target.name]: e.target.value }));
  };


  const filteredProducts = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === "") {
      return products; 
    }

    const query = searchQuery.toLowerCase().trim();
    
    return products.filter((product) => {
      const nameMatch = product.name?.toLowerCase().includes(query);
      const descriptionMatch = product.description?.toLowerCase().includes(query);
      const categoryMatch = product.category?.toLowerCase().includes(query);
      
      return nameMatch || descriptionMatch || categoryMatch;
    });
  }, [products, searchQuery]);

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Latest Listings</h1>
          {searchQuery && (
            <p className="search-results-text mt-2">
              Showing {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} for "{searchQuery}"
            </p>
          )}
        </div>
        <div className="flex gap-4">
          <select
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handleFilterChange}
            className="form-group input"
          >
            <option value="">All Prices</option>
            <option value="1000">Under ₹1000</option>
            <option value="50000">Under ₹50000</option>
            <option value="100000">Under ₹100000</option>
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="no-products">
          <svg className="no-products-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2>No products found</h2>
          {searchQuery ? (
            <p>Try adjusting your search terms or browse all products</p>
          ) : (
            <p>No products available in this category yet.</p>
          )}
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;





