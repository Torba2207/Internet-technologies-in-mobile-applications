$(function () {

    // Make a random nonce: 16 random bytes as hex (32 characters)
    function generateNonce() {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }
    // 0. Generate the nonce and show it
    const nonce = generateNonce();
    $('#nonce').val(nonce);
    // Remove red error when user types
    $('#login, #password').on('input', function () {
      $(this).removeClass('is-invalid');
    });
  
    $('#loginForm').on('submit', function (e) {
      e.preventDefault(); // don't reload the page
  
      // 1. Take values from the fields
      const login = $('#login').val().trim();
      const password = $('#password').val();
  
      // 2. Check they are not empty
      $('#login').toggleClass('is-invalid', login === '');
      $('#password').toggleClass('is-invalid', password === '');
      if (login === '' || password === '') {
        $('#nonce').val('');
        return;
      }
  
      data = {
        login: login,
        password: password,
        nonce: nonce
      }
  
      console.log(data);
    });
  
  });