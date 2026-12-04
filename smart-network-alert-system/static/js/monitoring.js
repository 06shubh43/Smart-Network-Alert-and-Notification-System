document.addEventListener('DOMContentLoaded', () => {
    const pingButtons = document.querySelectorAll('.btn-ping');
    pingButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const deviceId = btn.getAttribute('data-id');
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
            try {
                const res = await fetch(`/devices/ping/${deviceId}`, { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    window.location.reload();
                }
            } catch (e) {
                console.error(e);
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="bi bi-arrow-repeat"></i> Ping';
            }
        });
    });
});
