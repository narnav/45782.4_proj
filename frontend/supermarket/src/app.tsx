import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/navbar/navbar";
import Home from "./pages/home/home";
import ProductDetails from "./pages/productDetails/productDetails";
import Login from "./pages/login/login";
import Register from "./pages/register/register";
import { authService } from "./services/auth";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess } from "./store/login";
import { useEffect } from "react";
import cartService from "./services/card";
import Cart from "./pages/cart/cart";
import { replaceCart } from "./store/cartSlice";
import type { CartItemModel } from "./models/cart_model";
import Payment from "./pages/payment/payment";
import OrderHistory from "./pages/orderHistory/orderHistory";
import AdminPanel from "./pages/adminPanel/adminPanel";
import { CART_STORAGE_KEY } from "./utils/config";

function App() {
    const dispatch = useDispatch();
    const cartItems = useSelector((state: any) => state.cart?.items || []);
    const isAuthenticated = useSelector((state: any) => state.auth?.isAuthenticated);
    useEffect(() => {
        authService.Me()
            .then(async (res) => {
                dispatch(loginSuccess({ user: res.user }));
                try {
                    const serverCart = await cartService.getMyCart();
                    if (serverCart && serverCart.items) {
                        dispatch(replaceCart(
                            (serverCart.items).map((it: CartItemModel) => ({
                                productId: String(it.product_id),
                                qty: it.quantity,
                            }))
                        ));
                    }
                } catch (e) {
                    console.error("Failed to load cart on app init");
                }
            })
            .catch(() => { 
            });
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
        } else {
            localStorage.removeItem(CART_STORAGE_KEY);
        }
    }, [cartItems, isAuthenticated]);

    return (
        <Router>
            <Toaster position="top-center" reverseOrder={false} />
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products-details/:id" element={<ProductDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Payment />} />
                <Route path="/order-history" element={<OrderHistory />} />
                <Route path="/admin" element={<AdminPanel />} />
            </Routes>
        </Router>
    );
}

export default App;