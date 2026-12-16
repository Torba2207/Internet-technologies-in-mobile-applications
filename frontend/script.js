$(function () {

    const API = '/backend/';
    let nonce = null;

    // SHA-256 of a string, as hex
    async function sha256(text) {
      const bytes = new TextEncoder().encode(text);
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    }

    function showResult(success, message) {
      $('#result')
        .removeClass('d-none alert-success alert-danger')
        .addClass(success ? 'alert-success' : 'alert-danger')
        .text(message);
    }

    // 0. Ask the server for a new one-time nonce and show it
    function loadNonce() {
      nonce = null;
      $('#nonce').val('');
      return $.getJSON(API + 'nonce.php')
        .done(function (res) {
          nonce = res.nonce;
          $('#nonce').val(nonce);
        })
        .fail(function () {
          showResult(false, 'Could not get a nonce from the server.');
        });
    }

    loadNonce();

    // Remove red error when user types
    $('#login, #password').on('input', function () {
      $(this).removeClass('is-invalid');
    });

    $('#loginForm').on('submit', async function (e) {
      e.preventDefault(); // don't reload the page

      // 1. Take values from the fields
      const login = $('#login').val().trim();
      const password = $('#password').val();

      // 2. Check they are not empty
      $('#login').toggleClass('is-invalid', login === '');
      $('#password').toggleClass('is-invalid', password === '');
      if (login === '' || password === '') {
        return;
      }
      if (!nonce) {
        showResult(false, 'No nonce yet. Try again.');
        return;
      }

      // 3. Response = SHA-256( SHA-256(password) + nonce ).
      //    The password itself never leaves the browser.
      const response = await sha256(await sha256(password) + nonce);

      const data = {
        login: login,
        response: response
      };
      console.log(data);

      // 4. Send to the server; the nonce is spent after this, so get a new one
      $.post(API + 'login.php', data, null, 'json')
        .done(function (res) {
          showResult(res.success, res.message);
        })
        .fail(function (xhr) {
          const res = xhr.responseJSON;
          showResult(false, res ? res.message : 'Server error.');
        })
        .always(function () {
          $('#password').val('');
          loadNonce();
        });
    });

  });
