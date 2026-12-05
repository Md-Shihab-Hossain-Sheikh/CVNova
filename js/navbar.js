import { getCurrentUser } from './auth.js';

export async function updateNavbar() {
    const user = await getCurrentUser();
    
    // ধরো তোমার নেভিগেশন বারে Sign in বাটনের id হলো "navAuthBtn"
    const navAuthBtn = document.getElementById('navAuthBtn');
    const navDashboardBtn = document.getElementById('navDashboardBtn');

    if (user) {
        // ইউজার লগইন থাকলে
        if (navAuthBtn) navAuthBtn.style.display = 'none'; // Sign in লুকাও
        if (navDashboardBtn) navDashboardBtn.style.display = 'block'; // Dashboard দেখাও
    } else {
        // ইউজার লগইন না থাকলে
        if (navAuthBtn) navAuthBtn.style.display = 'block';
        if (navDashboardBtn) navDashboardBtn.style.display = 'none';
    }
}