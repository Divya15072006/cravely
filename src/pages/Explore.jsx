import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Bookmark, ArrowUpRight, Plus,Star } from 'lucide-react';
import { CATEGORIES, RESTAURANTS } from '../data/mockData';
import './Explore.css';

function Explore({
  selectedLocation,
  savedIds,
  onToggleSave,
  onAddToCart,
  isRestaurantsView = false,
}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('q') || '';

  const updateParams = (newCategory, newQuery) => {
    const params = {};
    if (newCategory && newCategory !== 'All') params.category = newCategory;
    if (newQuery && newQuery.trim()) params.q = newQuery;
    setSearchParams(params);
  };

  // Filter restaurants by active cuisine & search query
  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return RESTAURANTS.filter((rest) => {
      const matchesCategory =
        activeCategory === 'All' ||
        rest.cuisine.toLowerCase() === activeCategory.toLowerCase() ||
        (activeCategory === 'Pizza' && rest.cuisine === 'Italian');

      const matchesQuery =
        !q ||
        rest.name.toLowerCase().includes(q) ||
        rest.cuisine.toLowerCase().includes(q) ||
        rest.description.toLowerCase().includes(q) ||
        rest.menu.some(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
        );

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  // Flatten all dishes so users can also discover & quick-add individual dishes
  const matchingDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allDishes = RESTAURANTS.flatMap((rest) =>
      rest.menu.map((item) => ({
        ...item,
        restaurantId: rest.id,
        restaurantName: rest.name,
        cuisine: rest.cuisine,
        deliveryFee: rest.deliveryFee,
      }))
    );

    return allDishes.filter((dish) => {
      const matchesCategory =
        activeCategory === 'All' ||
        dish.cuisine.toLowerCase() === activeCategory.toLowerCase() ||
        (activeCategory === 'Pizza' && dish.category.toLowerCase().includes('pizza'));

      const matchesQuery =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q) ||
        dish.restaurantName.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const cuisineOptions = ['All', ...CATEGORIES.map((c) => c.name)];

  return (
    <div>
      {/* Page Header & Search / Filter Controls */}
      <section className="explore-header">
        <div className="container">
          <p className="explore-kicker">
            {isRestaurantsView ? 'Curated Directory' : 'Culinary Discovery'} &middot;{' '}
            {selectedLocation}
          </p>
          <h1 className="explore-title">
            {isRestaurantsView ? 'Kitchens & Tables' : 'Explore dishes & kitchens.'}
          </h1>
          <p className="explore-lead">
            Filter by cuisine or search directly for a dish, ingredient, or neighbourhood
            kitchen.
          </p>

          <div className="explore-controls">
            <div className="explore-search-bar">
              <Search size={18} strokeWidth={1.75} />
              <input
                type="text"
                className="explore-search-input"
                placeholder="Search by dish, cuisine, or restaurant name..."
                value={searchQuery}
                onChange={(e) => updateParams(activeCategory, e.target.value)}
                aria-label="Filter dishes and restaurants"
              />
              {(searchQuery || activeCategory !== 'All') && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => updateParams('All', '')}
                >
                  Reset
                </button>
              )}
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter by cuisine">
              {cuisineOptions.map((cuisine) => (
                <button
                  key={cuisine}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cuisine}
                  className={`filter-tab ${activeCategory === cuisine ? 'active' : ''}`}
                  onClick={() => updateParams(cuisine, searchQuery)}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Results */}
      <section className="explore-body">
        <div className="container">
          <div className="results-summary">
            <span>
              Showing {filteredRestaurants.length}{' '}
              {filteredRestaurants.length === 1 ? 'kitchen' : 'kitchens'}
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
            </span>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="empty-state">
              <h3>No kitchens matched your current filter.</h3>
              <p style={{ marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                Try clearing your search or selecting another cuisine above.
              </p>
              <button
                type="button"
                className="quick-add-btn"
                onClick={() => updateParams('All', '')}
              >
                Show all kitchens
              </button>
            </div>
          ) : (
            <div className="restaurants-list">
              {filteredRestaurants.map((restaurant) => {
                const isSaved = savedIds.includes(restaurant.id);
                return (
                  <article key={restaurant.id} className="rest-card">
                    <div className="rest-card-top">
                      <span className="rest-collection-tag">
                        {restaurant.collection} &middot; {restaurant.cuisine}
                      </span>

                      <button
                        type="button"
                        className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => onToggleSave(restaurant.id)}
                        aria-label={isSaved ? 'Remove from saved' : 'Save restaurant'}
                      >
                        <Bookmark
                          size={15}
                          fill={isSaved ? 'currentColor' : 'none'}
                          strokeWidth={1.75}
                        />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>

                    <Link
                      to={`/restaurant/${restaurant.id}`}
                      className="rest-img-link"
                    >
                      <img
                        src={restaurant.heroImage}
                        alt={restaurant.name}
                        className="rest-img"
                        loading="lazy"
                      />
                    </Link>

                    <div className="rest-heading-row">
                      <Link to={`/restaurant/${restaurant.id}`}>
                        <h2 className="rest-name">{restaurant.name}</h2>
                      </Link>
                      <span
  className="rest-price"
  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
>
  <Star size={14} fill="var(--color-caramel)" color="var(--color-caramel)" />
  {restaurant.rating.toFixed(1)}
</span>
                    </div>

                    <p className="rest-desc">{restaurant.description}</p>

                    <div className="rest-meta-footer">
                      <span>
                        {restaurant.neighborhood} &middot; {restaurant.deliveryTime}
                      </span>
                      <Link
                        to={`/restaurant/${restaurant.id}`}
                        className="view-menu-link"
                      >
                        View Menu <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Individual Dishes Spotlight */}
          {matchingDishes.length > 0 && (
            <div className="matching-dishes-section">
              <p className="explore-kicker">Direct from the Menu</p>
              <h2>Dishes you can order right now</h2>
              <p className="dishes-sub">
                Add signature plates straight to your bag or open the kitchen for full
                details.
              </p>

              <div className="dishes-grid">
                {matchingDishes.map((dish) => (
                  <div key={dish.id} className="dish-item">
                    <div className="dish-img-wrap">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="dish-img"
                        loading="lazy"
                      />
                    </div>

                    <Link
                      to={`/restaurant/${dish.restaurantId}`}
                      className="dish-kitchen-label"
                    >
                      {dish.restaurantName}
                    </Link>

                    <div className="dish-title-row">
                      <h3 className="dish-name">{dish.name}</h3>
                      <span className="dish-price">₹{dish.price}</span>
                    </div>

                    <p className="dish-desc">{dish.description}</p>

                    <button
                      type="button"
                      className="quick-add-btn"
                      onClick={() => onAddToCart(dish)}
                    >
                      <Plus size={15} /> Add to Bag
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Explore;