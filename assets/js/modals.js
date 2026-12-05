    // ========== PROJECT MODALS ==========
    function openModal(id) {
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.style.display = 'flex';
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
    }
    function closeModal(event, force) {
      const overlay = force ? event.target.closest('.modal-overlay') : event.currentTarget;
      overlay.classList.remove('open');
      setTimeout(() => {
        overlay.style.display = 'none';
        document.body.style.overflow = '';
      }, 300);
    }
    // Close on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(m => {
          m.classList.remove('open');
          setTimeout(() => { m.style.display = 'none'; document.body.style.overflow = ''; }, 300);
        });
      }
    });
