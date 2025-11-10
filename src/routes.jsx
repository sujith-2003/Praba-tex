import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Products from "./components/products/Products";
import ProductDetails from "./components/products/ProductDetails";
import NotPageFound from "./components/minions/NotPageFound";
import AdminPage from "./admin/AdminPage";
import Collections from "./pages/Collection";
import PrabhaHotCol from "./pages/PrabhaHotCol";
import Below499 from "./pages/Below499";
import Offers from "./pages/Offers";
import NewArrivalsPage from "./pages/NewArrivals";
import Wishlist from "./pages/Wishlist";
import CartPage from "./pages/CartPage";

const RoutesList = () => (
  <Routes>

    <Route path="*" element={<NotPageFound />} />

    {/* Public Routes */}
    <Route path="/" element={<Home />} />
    <Route path="/collection" element={<Collections />} />
    <Route path="/collection/:collection" element={<Products />} />
    <Route path="/prabhaHotCollection" element={<PrabhaHotCol />} />
    <Route path="/newarrivals" element={<NewArrivalsPage />} />
    <Route path="/below499" element={<Below499 />} />
    <Route path="/offers" element={<Offers />} />

    {/* Buttons */}
    <Route path="/wishlist" element={<Wishlist />} />
    <Route path="/cartpage" element={<CartPage />} />

    {/* Product Details */}
    <Route path="/product/:id" element={<ProductDetails />} />

    {/* Admin Dashboard (Single Entry Point) */}
    <Route path="/adminpage" element={<AdminPage />} />
  </Routes>
);

export default RoutesList;