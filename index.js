 const subscribersData = {
    admin: { id: 0, name: 'مدیر سیستم', email: 'admin@cinemahamed.com', age: 0, restriction: 99, plan: 'full_access' },
    subscriber1: { id: 1, name: 'احمد رضایی', email: 'ahmad@example.com', age: 28, restriction: 18, plan: 'premium' },
    subscriber2: { id: 2, name: 'مهدی کریمی', email: 'mehdi@example.com', age: 16, restriction: 12, plan: 'standard' }
  };


  let moviesData = [
    { id: 1, type: 'movie', title: 'شکارچی مه', year: 2023, duration: 125, rating: 8.2, age_limit: 15, genre: 'اکشن', director: 'حامد کریمی', description: 'داستانی مهیج و پرتنش' },
    { id: 2, type: 'movie', title: 'تایتان خفته', year: 2024, duration: 142, rating: 8.7, age_limit: 18, genre: 'درام', director: 'سارا محمدی', description: 'روایتی از عشق و فداکاری' },
    { id: 3, type: 'movie', title: 'شب بی‌ستاره', year: 2022, duration: 118, rating: 7.9, age_limit: 12, genre: 'رازآلود', director: 'علی رضایی', description: 'یک معمای تاریک' },
    { id: 4, type: 'series', title: 'سرزمین کهن', year: 2023, seasons: 3, rating: 9.1, age_limit: 15, genre: 'فانتزی', director: 'حامد کریمی', description: 'سریال فانتزی محبوب' },
    { id: 5, type: 'series', title: 'پادشاهی سایه‌ها', year: 2024, seasons: 2, rating: 8.5, age_limit: 18, genre: 'اکشن', director: 'مهدی عباسی', description: 'مبارزه برای قدرت' },
    { id: 6, type: 'movie', title: 'آخرین نفس', year: 2024, duration: 135, rating: 8.9, age_limit: 12, genre: 'درام', director: 'نرگس کریمی', description: 'داستانی تکان دهنده' },
    { id: 7, type: 'series', title: 'شب طولانی', year: 2023, seasons: 4, rating: 8.8, age_limit: 16, genre: 'جنایی', director: 'رضا حیدری', description: 'قصه کارآگاهان' }
  ];

  let historyData = [];
  let favoritesData = [];

  let nextContentId = 8;
  let nextHistoryId = 1;
  let nextFavId = 1;

  let currentRole = 'subscriber1';


  function saveToLocalStorage() {
    localStorage.setItem('cinema_movies', JSON.stringify(moviesData));
    localStorage.setItem('cinema_history', JSON.stringify(historyData));
    localStorage.setItem('cinema_favorites', JSON.stringify(favoritesData));
    localStorage.setItem('cinema_next_ids', JSON.stringify({ nextContentId, nextHistoryId, nextFavId }));
  }

  function loadFromLocalStorage() {
    const savedMovies = localStorage.getItem('cinema_movies');
    const savedHistory = localStorage.getItem('cinema_history');
    const savedFavorites = localStorage.getItem('cinema_favorites');
    const savedIds = localStorage.getItem('cinema_next_ids');
    
    if (savedMovies) moviesData = JSON.parse(savedMovies);
    if (savedHistory) historyData = JSON.parse(savedHistory);
    if (savedFavorites) favoritesData = JSON.parse(savedFavorites);
    if (savedIds) {
      const ids = JSON.parse(savedIds);
      nextContentId = ids.nextContentId;
      nextHistoryId = ids.nextHistoryId;
      nextFavId = ids.nextFavId;
    }
  }


  function getCurrentSubscriber() {
    return subscribersData[currentRole];
  }

  function getCurrentProfileId() {
    const sub = getCurrentSubscriber();
    return sub ? sub.id : 0;
  }

  function canAccessProfile(profileId) {
    if (currentRole === 'admin') return true;
    return profileId === getCurrentProfileId();
  }

  function getVisibleData(dataArray, profileIdField = 'profileId') {
    if (currentRole === 'admin') return dataArray;
    const currentId = getCurrentProfileId();
    return dataArray.filter(item => item[profileIdField] === currentId);
  }

  function validateAgeRestriction(contentAgeLimit, profileId) {
    if (currentRole === 'admin') return true;
    const subscriber = subscribersData[currentRole];
    return contentAgeLimit <= subscriber.restriction;
  }


  function updateDashboardProfile() {
    const sub = getCurrentSubscriber();
    if (sub) {
      document.getElementById('profile-name').innerText = sub.name;
      document.getElementById('profile-id').innerText = sub.id;
      document.getElementById('profile-age').innerText = sub.age;
      document.getElementById('profile-restriction').innerHTML = sub.restriction;
      document.getElementById('profile-email').innerText = sub.email;
      document.getElementById('profile-plan').innerText = sub.plan === 'premium' ? 'پرمیوم' : (sub.plan === 'standard' ? 'استاندارد' : 'دسترسی کامل');
    }
  }

  function renderMovies(filter = 'all') {
    const grid = document.getElementById('movies-grid');
    let filtered = moviesData.filter(m => filter === 'all' || m.type === filter);
    
    if (currentRole !== 'admin') {
      const subscriber = getCurrentSubscriber();
      filtered = filtered.filter(m => m.age_limit <= subscriber.restriction);
    }
    
    grid.innerHTML = filtered.map(movie => `
      <div class="movie-card">
        ${currentRole === 'admin' ? `
          <div class="admin-actions">
            <button class="btn-danger edit-content" data-id="${movie.id}" style="background:#ffc107; color:#000;">✎</button>
            <button class="btn-danger delete-content" data-id="${movie.id}" style="background:#dc3545;">🗑</button>
          </div>
        ` : ''}
        <i class="fas ${movie.type === 'movie' ? 'fa-film' : 'fa-tv'}" style="font-size:2rem; color:#ff7a7e"></i>
        <h3>${movie.title}</h3>
        <div>سال ${movie.year} | امتیاز ${movie.rating}</div>
        <div>${movie.type === 'movie' ? movie.duration + ' دقیقه' : movie.seasons + ' فصل'}</div>
        <div><i class="fas fa-tag"></i> ${movie.genre || 'مشخص نشده'}</div>
        <div><i class="fas fa-user"></i> کارگردان: ${movie.director || 'نامشخص'}</div>
        <div class="movie-actions" style="margin-top:1rem; display:flex; gap:0.5rem">
          <button class="btn-primary watch-btn" data-id="${movie.id}" data-type="${movie.type}" data-title="${movie.title}" data-age="${movie.age_limit}"><i class="fas fa-play"></i> تماشا</button>
          <button class="btn-primary fav-btn" data-id="${movie.id}" data-type="${movie.type}" data-title="${movie.title}"><i class="fas fa-heart"></i> علاقه</button>
        </div>
        ${movie.age_limit > 0 ? `<div class="error-msg">🔞 محدودیت سنی: ${movie.age_limit}+</div>` : ''}
      </div>
    `).join('');

    document.querySelectorAll('.watch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ageLimit = parseInt(btn.dataset.age);
        const profileId = getCurrentProfileId();
        if (validateAgeRestriction(ageLimit, profileId)) {
          addToHistory(profileId, parseInt(btn.dataset.id), btn.dataset.type, btn.dataset.title);
        } else {
          alert('⛔ محدودیت سنی: دسترسی به این محتوا مجاز نیست.');
        }
      });
    });
    
    document.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const profileId = getCurrentProfileId();
        addToFavorites(profileId, parseInt(btn.dataset.id), btn.dataset.type, btn.dataset.title);
      });
    });

    if (currentRole === 'admin') {
      document.querySelectorAll('.delete-content').forEach(btn => {
        btn.addEventListener('click', () => {
          if (confirm('آیا از حذف این محتوا اطمینان دارید؟')) {
            const id = parseInt(btn.dataset.id);
            moviesData = moviesData.filter(m => m.id !== id);
            saveToLocalStorage();
            renderMovies(document.querySelector('.filter-btn.active')?.dataset.filter || 'all');
            showValidationMsg('content-form-msg', '✅ محتوا حذف شد', false);
          }
        });
      });
      
      document.querySelectorAll('.edit-content').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.dataset.id);
          const content = moviesData.find(m => m.id === id);
          if (content) {
            document.getElementById('new-content-type').value = content.type;
            document.getElementById('new-title').value = content.title;
            document.getElementById('new-year').value = content.year;
            if (content.type === 'movie') {
              document.getElementById('new-duration').value = content.duration;
            } else {
              document.getElementById('new-seasons').value = content.seasons;
            }
            document.getElementById('new-rating').value = content.rating;
            document.getElementById('new-age-limit').value = content.age_limit;
            document.getElementById('new-genre').value = content.genre || '';
            document.getElementById('new-director').value = content.director || '';
            document.getElementById('new-description').value = content.description || '';
            toggleContentFormFields(content.type);
            document.getElementById('admin-content-form').scrollIntoView({ behavior: 'smooth' });
            window.editContentId = id;
          }
        });
      });
    }
  }

  function toggleContentFormFields(type) {
    const movieFields = document.getElementById('movie-duration-field');
    const seriesFields = document.getElementById('series-seasons-field');
    if (type === 'movie') {
      movieFields.style.display = 'flex';
      seriesFields.style.display = 'none';
    } else {
      movieFields.style.display = 'none';
      seriesFields.style.display = 'flex';
    }
  }

  function addNewContent() {
    if (currentRole !== 'admin') return;
    
    const type = document.getElementById('new-content-type').value;
    const title = document.getElementById('new-title').value.trim();
    const year = parseInt(document.getElementById('new-year').value);
    const rating = parseFloat(document.getElementById('new-rating').value) || 7.0;
    const ageLimit = parseInt(document.getElementById('new-age-limit').value);
    const genre = document.getElementById('new-genre').value.trim();
    const director = document.getElementById('new-director').value.trim();
    const description = document.getElementById('new-description').value.trim();

    if (!title || !year) {
      showValidationMsg('content-form-msg', '❌ عنوان و سال انتشار الزامی است', true);
      return;
    }

    if (window.editContentId) {
      const index = moviesData.findIndex(m => m.id === window.editContentId);
      if (index !== -1) {
        moviesData[index] = { ...moviesData[index], title, year, rating, age_limit: ageLimit, genre, director, description };
        if (type === 'movie') {
          const duration = parseInt(document.getElementById('new-duration').value);
          if (duration) moviesData[index].duration = duration;
        } else {
          const seasons = parseInt(document.getElementById('new-seasons').value);
          if (seasons) moviesData[index].seasons = seasons;
        }
        showValidationMsg('content-form-msg', '✅ محتوا ویرایش شد', false);
      }
      window.editContentId = null;
    } else {
      if (type === 'movie') {
        const duration = parseInt(document.getElementById('new-duration').value);
        if (!duration) { showValidationMsg('content-form-msg', '❌ مدت زمان فیلم الزامی است', true); return; }
        moviesData.unshift({ id: nextContentId++, type: 'movie', title, year, duration, rating, age_limit: ageLimit, genre, director, description });
      } else {
        const seasons = parseInt(document.getElementById('new-seasons').value);
        if (!seasons) { showValidationMsg('content-form-msg', '❌ تعداد فصل‌ها الزامی است', true); return; }
        moviesData.unshift({ id: nextContentId++, type: 'series', title, year, seasons, rating, age_limit: ageLimit, genre, director, description });
      }
      showValidationMsg('content-form-msg', '✅ محتوای جدید اضافه شد', false);
    }

    document.getElementById('new-title').value = '';
    document.getElementById('new-year').value = '';
    document.getElementById('new-duration').value = '';
    document.getElementById('new-seasons').value = '';
    document.getElementById('new-rating').value = '';
    document.getElementById('new-genre').value = '';
    document.getElementById('new-director').value = '';
    document.getElementById('new-description').value = '';
    saveToLocalStorage();
    renderMovies(document.querySelector('.filter-btn.active')?.dataset.filter || 'all');
  }

  function addToHistory(pid, cid, type, title) {
    const duration = prompt('مدت تماشا (ثانیه):', '1200');
    if (!duration || isNaN(duration)) return;
    const totalDur = type === 'movie' ? 7500 : 5400;
    const progress = Math.min(100, Math.floor((parseInt(duration) / totalDur) * 100));
    historyData.unshift({ 
      id: nextHistoryId++, 
      profileId: pid, 
      contentId: cid, 
      contentType: type, 
      title, 
      duration: parseInt(duration), 
      watchDate: new Date().toISOString().slice(0,10), 
      progress
    });
    saveToLocalStorage();
    renderHistory();
    showValidationMsg('history-validation-msg', '✅ تماشا ثبت شد', false);
  }

  function addToFavorites(pid, cid, type, title) {
    if (favoritesData.some(f => f.profileId === pid && f.contentId === cid && f.contentType === type)) {
      showValidationMsg('fav-validation-msg', '⚠️ قبلاً اضافه شده', true);
      return;
    }
    favoritesData.unshift({ 
      id: nextFavId++, 
      profileId: pid, 
      contentType: type, 
      contentId: cid, 
      title, 
      addedDate: new Date().toISOString().slice(0,10)
    });
    saveToLocalStorage();
    renderFavorites();
    showValidationMsg('fav-validation-msg', '✅ به علاقه‌مندی اضافه شد', false);
  }

  function renderHistory() {
    const container = document.getElementById('history-list');
    let filtered = getVisibleData(historyData, 'profileId');
    if (filtered.length === 0) { container.innerHTML = '<div class="glass-card">تاریخچه تماشایی برای نمایش وجود ندارد.</div>'; return; }
    container.innerHTML = filtered.map(item => `
      <div class="history-item">
        <i class="fas fa-eye"></i>
        <div style="flex:1"><strong>${item.title}</strong><br>${item.watchDate} | پیشرفت ${item.progress}%</div>
        ${currentRole === 'admin' ? `<button class="btn-danger delete-hist" data-id="${item.id}" style="padding:0.3rem 0.8rem;">🗑</button>` : ''}
      </div>
    `).join('');
    
    if (currentRole === 'admin') {
      document.querySelectorAll('.delete-hist').forEach(btn => {
        btn.addEventListener('click', () => { 
          historyData = historyData.filter(h => h.id !== parseInt(btn.dataset.id)); 
          saveToLocalStorage();
          renderHistory(); 
        });
      });
    }
  }

  function renderFavorites() {
    const container = document.getElementById('favorites-list');
    let filtered = getVisibleData(favoritesData, 'profileId');
    if (filtered.length === 0) { container.innerHTML = '<div class="glass-card">علاقه‌مندی‌ای برای نمایش وجود ندارد.</div>'; return; }
    container.innerHTML = filtered.map(item => `
      <div class="favorite-item">
        <i class="fas fa-heart" style="color:#ff5a5f"></i>
        <div style="flex:1"><strong>${item.title}</strong><br>اضافه ${item.addedDate}</div>
        ${currentRole === 'admin' ? `<button class="btn-danger delete-fav" data-id="${item.id}" style="padding:0.3rem 0.8rem;">🗑</button>` : ''}
      </div>
    `).join('');
    
    if (currentRole === 'admin') {
      document.querySelectorAll('.delete-fav').forEach(btn => {
        btn.addEventListener('click', () => { 
          favoritesData = favoritesData.filter(f => f.id !== parseInt(btn.dataset.id)); 
          saveToLocalStorage();
          renderFavorites(); 
        });
      });
    }
  }

  function renderReports() {
    if (currentRole !== 'admin') {
      document.getElementById('reports-container').innerHTML = '<div class="glass-card error-msg">⛔ دسترسی غیرمجاز! گزارش‌ها فقط برای مدیر سیستم قابل مشاهده است.</div>';
      return;
    }
    const container = document.getElementById('reports-container');
    container.innerHTML = `
      <div class="glass-card"><h3>📊 گزارش کاربران فعال</h3><p>تعداد پروفایل‌های فعال: ${new Set(historyData.map(h=>h.profileId)).size}</p></div>
      <div class="glass-card"><h3>🔥 گزارش محبوبیت محتوا</h3><p>کل بازدیدها: ${historyData.length}</p></div>
      <div class="glass-card"><h3>📈 نسبت علاقه‌مندی به تماشا</h3><p>${favoritesData.length} علاقه‌مندی در برابر ${historyData.length} بازدید</p></div>
      <div class="glass-card"><h3>🆕 گزارش تازگی محتوا</h3><p>محتوای ۲۰۲۴: ${moviesData.filter(m=>m.year===2024).length} عنوان</p></div>
      <div class="glass-card"><h3>⏳ تماشای ناقص</h3><p>ویدئوهای با پیشرفت کمتر از ۵۰٪: ${historyData.filter(h=>h.progress<50).length} مورد</p></div>
      <div class="glass-card"><h3>✅ آمار کلی</h3><p>تعداد کل فیلم‌ها: ${moviesData.filter(m=>m.type==='movie').length} | سریال‌ها: ${moviesData.filter(m=>m.type==='series').length}</p></div>
    `;
  }

  function showValidationMsg(elementId, msg, isError) {
    const el = document.getElementById(elementId);
    if (el) { el.innerHTML = `<div class="${isError ? 'error-msg' : 'success-msg'}">${msg}</div>`; setTimeout(() => el.innerHTML = '', 3000); }
  }

  function showPage(pageId) {
    document.querySelectorAll('.page-content').forEach(p => p.style.display = 'none');
    document.getElementById(`page-${pageId}`).style.display = 'block';
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.querySelector(`.nav-links a[data-page="${pageId}"]`)?.classList.add('active');
    
    if (pageId === 'dashboard') updateDashboardProfile();
    if (pageId === 'movies') {
      const adminForm = document.getElementById('admin-content-form');
      if (adminForm) adminForm.style.display = currentRole === 'admin' ? 'block' : 'none';
      renderMovies('all');
    }
    if (pageId === 'history') renderHistory();
    if (pageId === 'favorites') renderFavorites();
    if (pageId === 'reports') renderReports();
  }


  loadFromLocalStorage();

  document.querySelectorAll('.nav-links a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => { e.preventDefault(); showPage(link.dataset.page); });
  });
  
  document.querySelectorAll('.domain-card').forEach(card => {
    card.addEventListener('click', (e) => { e.preventDefault(); showPage(card.dataset.page); });
  });

  document.getElementById('role-select')?.addEventListener('change', (e) => {
    currentRole = e.target.value;
    updateDashboardProfile();
    if (currentRole !== 'admin') {
      if (document.getElementById('page-reports').style.display !== 'none') showPage('dashboard');
      if (document.getElementById('page-movies').style.display !== 'none') renderMovies('all');
      if (document.getElementById('page-history').style.display !== 'none') renderHistory();
      if (document.getElementById('page-favorites').style.display !== 'none') renderFavorites();
    } else {
      if (document.getElementById('page-movies').style.display !== 'none') renderMovies('all');
      if (document.getElementById('page-reports').style.display !== 'none') renderReports();
    }
  });

  document.getElementById('new-content-type')?.addEventListener('change', (e) => toggleContentFormFields(e.target.value));
  document.getElementById('submit-content-btn')?.addEventListener('click', addNewContent);
  document.getElementById('cancel-content-btn')?.addEventListener('click', () => {
    window.editContentId = null;
    document.getElementById('new-title').value = '';
    document.getElementById('new-year').value = '';
    document.getElementById('new-duration').value = '';
    document.getElementById('new-seasons').value = '';
    document.getElementById('new-rating').value = '';
    document.getElementById('new-genre').value = '';
    document.getElementById('new-director').value = '';
    document.getElementById('new-description').value = '';
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderMovies(this.dataset.filter);
    });
  });

  document.getElementById('add-history-btn')?.addEventListener('click', () => {
    const cid = document.getElementById('hist-cid')?.value;
    const type = document.getElementById('hist-type')?.value;
    const dur = document.getElementById('hist-dur')?.value;
    if (!cid || !dur) { showValidationMsg('history-validation-msg', '❌ همه فیلدها الزامی', true); return; }
    const profileId = getCurrentProfileId();
    const movie = moviesData.find(m => m.id == cid);
    if (!movie) { showValidationMsg('history-validation-msg', 'محتوا یافت نشد', true); return; }
    if (!validateAgeRestriction(movie.age_limit, profileId)) { showValidationMsg('history-validation-msg', '⛔ محدودیت سنی', true); return; }
    addToHistory(profileId, parseInt(cid), type, movie.title);
    document.getElementById('hist-cid').value = ''; document.getElementById('hist-dur').value = '';
  });

  document.getElementById('add-fav-btn')?.addEventListener('click', () => {
    const mid = document.getElementById('fav-mid')?.value;
    const sid = document.getElementById('fav-sid')?.value;
    if (!mid && !sid) { showValidationMsg('fav-validation-msg', 'حداقل یک فیلم یا سریال وارد کنید', true); return; }
    let cid = mid ? parseInt(mid) : parseInt(sid);
    let type = mid ? 'movie' : 'series';
    const content = moviesData.find(m => m.id === cid && m.type === type);
    if (!content) { showValidationMsg('fav-validation-msg', 'محتوا یافت نشد', true); return; }
    addToFavorites(getCurrentProfileId(), cid, type, content.title);
    document.getElementById('fav-mid').value = ''; document.getElementById('fav-sid').value = '';
  });

  updateDashboardProfile();
  showPage('dashboard');