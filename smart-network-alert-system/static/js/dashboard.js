// Dashboard dynamic refresh & Chart.js latency spectrum
document.addEventListener('DOMContentLoaded', () => {
    // Periodic stats polling
    function updateDashboardStats() {
        fetch('/api/stats')
            .then(res => res.json())
            .then(data => {
                // Update live uptime and online counter
                const uptimeEl = document.getElementById('network-uptime-val');
                if (uptimeEl) {
                    uptimeEl.textContent = data.uptime_percentage + '%';
                }
            })
            .catch(err => console.error('Dashboard poll error:', err));
    }

    // Refresh every 10 seconds
    setInterval(updateDashboardStats, 10000);
});
