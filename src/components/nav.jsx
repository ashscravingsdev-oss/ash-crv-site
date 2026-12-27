"use client";

import Link from "next/link";
import { ShoppingCart, Menu, User, LogOut, Settings, Package, UserCircle, Home, HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "@/store/cartSlice";
import { clearAuthErrors, logout } from "@/store/authSlice";
import { withRedirect } from "@/lib/after-login";

export function Navigation() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();

  const { items, loading } = useSelector(state => state.cart);
  const { isAuthenticated } = useSelector(state => state.auth);

  // Read cookies and update state whenever auth state changes
  useEffect(() => {
    const userCookie = Cookies.get('user');
    const tokenCookie = Cookies.get('accessToken');

    setUser(userCookie ? JSON.parse(userCookie) : null);
    setToken(tokenCookie || null);
  }, [isAuthenticated, loading]); // Re-run when someone signs in or out, or a sign-in runs out

  // Signing in from the cart or checkout comes back there
  const backTo = pathname === "/cart" || pathname === "/checkout" ? pathname : null;

  const menuItems = [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "Bundles", href: "/bundles" },
    { label: "Events", href: "/events" },
    // Phone menu only, so the top row stays roomy
    { label: "Charcuterie Boards", href: "/boards", phoneOnly: true },
    { label: "Cakes & Desserts", href: "/custom-cakes" },
    { label: "Subscriptions", href: "/subscriptions" },
  ];

  // Load the cart once, and again when someone signs in or out
  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch, isAuthenticated]);

  // In Navigation component
  const handleLogout = async () => {
    try {
      // Clear auth cookies
      Cookies.remove('accessToken');
      Cookies.remove('user');

      // Generate new session_id for guest
      const newSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      Cookies.set('session_id', newSessionId, { expires: 7 });

      // Clear local state
      setUser(null);
      setToken(null);

      // Dispatch Redux logout action
      await dispatch(logout());
      dispatch(clearAuthErrors());

      // Redirect to home page
      router.push('/login');

      // Fetch empty cart for new guest
      dispatch(fetchCart());

    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getUserInitials = () => {
    if (!user) return "U";

    if (user?.username) {
      return user.username.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
    }
    if (user?.name) {
      return user.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  // Calculate total cart items
  const totalItems = items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20 lg:h-24">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-header-600w.png"
              alt="Ash's Cravings"
              className="h-11 lg:h-[72px] w-auto"
            />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8 mt-2">
            {menuItems.filter((item) => !item.phoneOnly).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[13px] lg:text-[15px] font-medium uppercase tracking-[0.12em] transition-colors ${pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Cart Button */}
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative hover:bg-accent mt-2"
              disabled={loading}
            >
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5 text-foreground" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
                {loading && (
                  <span className="absolute -top-1 -right-1">
                    <div className="h-5 w-5 rounded-full border-2 border-t-transparent border-red-500 animate-spin"></div>
                  </span>
                )}
              </Link>
            </Button>

            {/* Login/User Section */}
            {!user ? (
              <>
                <Link
                  href={withRedirect("/login", backTo)}
                  className="mt-2 py-2 whitespace-nowrap text-[15px] font-medium text-foreground underline underline-offset-4 decoration-brand-tobacco/50 md:hidden"
                >
                  Sign in
                </Link>
                <Link href={withRedirect("/login", backTo)} className="hidden md:block">
                  <Button>Sign in</Button>
                </Link>
              </>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full hover:bg-accent p-0"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={user?.profilePic || ""}
                        alt={user?.username || user?.name || "User"}
                      />
                      <AvatarFallback className="bg-primary text-white">
                        {getUserInitials()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-56 mt-2 border border-border shadow-lg rounded-xl"
                  align="end"
                >
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.username || user?.name || "Welcome"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email || "user@example.com"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link
                      href="/account"
                      className={`flex items-center w-full ${pathname === "/account"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <HomeIcon className="mr-2 h-4 w-4" />
                      <span className="text-sm font-medium">Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link
                      href="/account/profile"
                      className={`flex items-center w-full ${pathname === "/account/profile" || pathname.startsWith("/account/profile/")
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span className="text-sm font-medium">Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link
                      href="/account/orders"
                      className={`flex items-center w-full ${pathname === "/account/orders" || pathname.startsWith("/account/orders/")
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <Package className="mr-2 h-4 w-4" />
                      <span className="text-sm font-medium">Orders</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer text-red-600 hover:text-red-700"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden hover:bg-accent mt-2"
                >
                  <Menu className="h-5 w-5 text-foreground" />
                  <span className="sr-only">Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-4 mt-8">
                  {/* User Info in Mobile Menu */}
                  {user && (
                    <div className="flex items-center gap-3 pb-4 border-b border-border mb-2">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.profilePic} alt={user.username || user.name} />
                        <AvatarFallback className="bg-primary text-white">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{user.username || user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  )}

                  {/* Menu Items */}
                  {menuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`text-sm font-medium transition-colors py-1 ${pathname === item.href || pathname.startsWith(item.href + "/")
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      {item.label}
                    </Link>
                  ))}

                  <div className="border-t border-border pt-4 mt-4">
                    {!user ? (
                      <>
                        <Link href={withRedirect("/register", backTo)}>
                          <Button className="w-full mb-3">Create my account</Button>
                        </Link>
                        <Link href={withRedirect("/login", backTo)}>
                          <Button variant="outline" className="w-full">
                            Sign in
                          </Button>
                        </Link>
                        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                          For ordering meals and snacks, and managing your subscription. Cakes, desserts and boards
                          don&apos;t need one.
                        </p>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/account"
                          className={`flex items-center gap-3 py-3 text-sm font-medium transition-colors ${pathname === "/account"
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          <HomeIcon className="h-5 w-5" />
                          Dashboard
                        </Link>
                        <Link
                          href="/account/profile"
                          className={`flex items-center gap-3 py-3 text-sm font-medium transition-colors ${pathname === "/account/profile" || pathname.startsWith("/account/profile/")
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          <UserCircle className="h-5 w-5" />
                          Profile
                        </Link>
                        <Link
                          href="/account/orders"
                          className={`flex items-center gap-3 py-3 text-sm font-medium transition-colors ${pathname === "/account/orders" || pathname.startsWith("/account/orders/")
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          <Package className="h-5 w-5" />
                          Orders
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}