// form-handler.js - Form submission dengan pembersihan otomatis

class FormHandler {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.btnText = document.getElementById('btnText');
        this.btnLoader = document.getElementById('btnLoader');
        this.formMessage = document.getElementById('formMessage');
        
        this.init();
    }
    
    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.setupRealTimeValidation();
    }
    
    // Fungsi untuk menampilkan toast notifikasi
    showToast(message, type = 'info') {
        // Hapus toast sebelumnya jika ada
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        // Buat elemen toast baru
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Tampilkan toast
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        // Sembunyikan toast setelah 5 detik
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 5000);
    }
    
    // Fungsi untuk menampilkan pesan di form
    showFormMessage(message, type = 'success') {
        this.formMessage.textContent = message;
        this.formMessage.className = `form-message ${type}`;
        this.formMessage.style.display = 'block';
        
        // Scroll ke form message jika di mobile
        if (window.innerWidth <= 768) {
            this.formMessage.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }
        
        // Sembunyikan pesan setelah 5 detik untuk success
        if (type === 'success') {
            setTimeout(() => {
                this.formMessage.style.display = 'none';
            }, 5000);
        }
    }
    
    // Fungsi untuk membersihkan form
    clearForm() {
        const formInputs = this.form.querySelectorAll('input, textarea');
        formInputs.forEach(input => {
            input.value = '';
            // Reset visual state
            input.style.borderColor = '';
            input.style.backgroundColor = '';
        });
        
        console.log('Form cleared successfully');
    }
    
    // Fungsi untuk validasi form
    validateForm(formData) {
        const { name, email, subject, message } = formData;
        
        // Validasi nama
        if (!name || name.trim().length < 2) {
            this.showToast('Nama harus minimal 2 karakter', 'error');
            return false;
        }
        
        // Validasi email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            this.showToast('Format email tidak valid', 'error');
            return false;
        }
        
        // Validasi subject
        if (!subject || subject.trim().length < 5) {
            this.showToast('Subjek harus minimal 5 karakter', 'error');
            return false;
        }
        
        // Validasi message
        if (!message || message.trim().length < 10) {
            this.showToast('Pesan harus minimal 10 karakter', 'error');
            return false;
        }
        
        return true;
    }
    
    // Setup real-time validation
    setupRealTimeValidation() {
        const inputs = this.form.querySelectorAll('input, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                // Reset visual feedback saat user mulai mengetik
                if (input.value.trim() !== '') {
                    input.style.borderColor = '';
                    input.style.backgroundColor = '';
                }
            });
        });
    }
    
    // Validasi individual field
    validateField(field) {
        const value = field.value.trim();
        
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                field.style.borderColor = '#e74c3c';
                field.style.backgroundColor = 'rgba(231, 76, 60, 0.1)';
            }
        }
        
        if (field.required && !value) {
            field.style.borderColor = '#e74c3c';
            field.style.backgroundColor = 'rgba(231, 76, 60, 0.1)';
        }
    }
    
    // Tampilkan loading state
    showLoading() {
        this.submitBtn.classList.add('loading');
        this.btnText.textContent = 'Mengirim...';
        this.btnLoader.style.display = 'inline-block';
        this.submitBtn.disabled = true;
    }
    
    // Sembunyikan loading state
    hideLoading() {
        this.submitBtn.classList.remove('loading');
        this.btnText.textContent = 'Kirim Pesan';
        this.btnLoader.style.display = 'none';
        this.submitBtn.disabled = false;
    }
    
    // Handle form submission
    async handleSubmit(event) {
        event.preventDefault();
        
        // Ambil data dari form
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            message: document.getElementById('message').value.trim()
        };
        
        console.log('Form data:', formData);
        
        // Validasi form
        if (!this.validateForm(formData)) {
            return;
        }
        
        // Tampilkan loading
        this.showLoading();
        
        try {
            // Kirim form menggunakan Formspree
            const response = await fetch(this.form.action, {
                method: 'POST',
                body: new FormData(this.form),
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Sukses mengirim
                console.log('Form submitted successfully');
                
                // Tampilkan pesan sukses
                this.showToast('Pesan berhasil dikirim!', 'success');
                this.showFormMessage('Terima kasih! Pesan Anda telah berhasil dikirim. Saya akan membalas secepatnya.', 'success');
                
                // Animasi sukses pada tombol
                this.submitBtn.classList.add('success');
                
                // Bersihkan form setelah 1 detik
                setTimeout(() => {
                    this.clearForm();
                    this.submitBtn.classList.remove('success');
                }, 1000);
                
            } else {
                throw new Error('Network response was not ok');
            }
            
        } catch (error) {
            console.error('Error submitting form:', error);
            
            // Tampilkan pesan error
            this.showToast('Gagal mengirim pesan. Silakan coba lagi.', 'error');
            this.showFormMessage('Maaf, terjadi kesalahan saat mengirim pesan. Silakan coba lagi dalam beberapa saat.', 'error');
            
        } finally {
            // Sembunyikan loading
            this.hideLoading();
        }
    }
}

// Inisialisasi form handler ketika halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    new FormHandler();
    
    // Tambahkan event listener untuk reset form manual (opsional)
    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.textContent = 'Reset Form';
    resetButton.className = 'btn reset-btn';
    resetButton.style.marginLeft = '10px';
    resetButton.style.backgroundColor = '#95a5a6';
    
    resetButton.addEventListener('click', function() {
        document.getElementById('contactForm').reset();
        document.getElementById('formMessage').style.display = 'none';
        new FormHandler().showToast('Form telah direset', 'info');
    });
    
    // Tambahkan tombol reset di samping tombol submit (opsional)
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.parentNode.appendChild(resetButton);
});