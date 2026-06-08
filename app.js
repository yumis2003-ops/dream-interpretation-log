import { analyzeDream } from './dream-analyzer.js';

// --- アプリケーションの状態管理 ---
let appState = {
  dreams: [],
  selectedSleepQuality: 1,
  selectedWakeupMood: 'positive',
  apiKey: '',
  filters: {
    search: '',
    tag: '',
    mood: ''
  }
};

// --- DOM 要素 ---
const dreamForm = document.getElementById('dream-form');
const dreamTitleInput = document.getElementById('dream-title-input');
const dreamContentInput = document.getElementById('dream-content-input');
const sleepQualitySelector = document.getElementById('sleep-quality-selector');
const wakeupMoodSelector = document.getElementById('wakeup-mood-selector');
const analyzeSubmitBtn = document.getElementById('analyze-submit-btn');

const resultBox = document.getElementById('result-box');
const resultStateInitial = document.getElementById('result-state-initial');
const resultStateLoading = document.getElementById('result-state-loading');
const resultStateSuccess = document.getElementById('result-state-success');
const resultScoreFill = document.getElementById('result-score-fill');
const resultScoreNum = document.getElementById('result-score-num');
const resultTagsContainer = document.getElementById('result-tags');
const resultInterpretation = document.getElementById('result-interpretation');
const resultAdvice = document.getElementById('result-advice');

const dreamLogsContainer = document.getElementById('dream-logs-container');
const historyCountLabel = document.getElementById('history-count');
const searchInput = document.getElementById('search-input');
const filterTagSelect = document.getElementById('filter-tag');
const filterMoodSelect = document.getElementById('filter-mood');
const clearFiltersBtn = document.getElementById('clear-filters-btn');

// 統計要素
const statTotalDreams = document.getElementById('stat-total-dreams');
const statAvgSleep = document.getElementById('stat-avg-sleep');
const statPctLucky = document.getElementById('stat-pct-lucky');
const statPctWarning = document.getElementById('stat-pct-warning');
const statPctStress = document.getElementById('stat-pct-stress');
const statsTagsList = document.getElementById('stats-tags-list');
const sleepTrendChart = document.getElementById('sleep-trend-chart');

// モーダル要素
const settingsModal = document.getElementById('settings-modal');
const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const apiKeyInput = document.getElementById('api-key-input');
const saveKeyBtn = document.getElementById('save-key-btn');
const deleteKeyBtn = document.getElementById('delete-key-btn');
const resetDataBtn = document.getElementById('reset-data-btn');
const exportDataBtn = document.getElementById('export-data-btn');
const importDataFile = document.getElementById('import-data-file');

// --- 初期化処理 ---
function init() {
  // LocalStorage からの読み込み
  loadDataFromStorage();

  // イベントリスナーのセットアップ
  setupEventListeners();

  // 初期画面の描画
  renderAll();
}

// --- データ読み込み・保存 ---
function loadDataFromStorage() {
  const savedDreams = localStorage.getItem('dream_analyzer_logs');
  if (savedDreams) {
    try {
      appState.dreams = JSON.parse(savedDreams);
    } catch (e) {
      console.error('保存された夢ログの解析に失敗しました。', e);
      appState.dreams = [];
    }
  }

  const savedKey = localStorage.getItem('dream_analyzer_api_key');
  if (savedKey) {
    appState.apiKey = savedKey;
    apiKeyInput.value = savedKey;
    deleteKeyBtn.style.display = 'inline-block';
  } else {
    deleteKeyBtn.style.display = 'none';
  }
}

function saveDreamsToStorage() {
  localStorage.setItem('dream_analyzer_logs', JSON.stringify(appState.dreams));
}

// --- イベントリスナー設定 ---
function setupEventListeners() {
  // 睡眠の質セレクター
  sleepQualitySelector.addEventListener('click', (e) => {
    if (e.target.classList.contains('rating-btn')) {
      const val = parseInt(e.target.dataset.val, 10);
      appState.selectedSleepQuality = val;
      
      // クラスの更新
      Array.from(sleepQualitySelector.children).forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.val, 10) === val);
      });
    }
  });

  // 目覚め気分セレクター
  wakeupMoodSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('.mood-btn');
    if (btn) {
      const mood = btn.dataset.mood;
      appState.selectedWakeupMood = mood;

      // クラスの更新
      Array.from(wakeupMoodSelector.children).forEach(b => {
        b.classList.toggle('active', b.dataset.mood === mood);
      });
    }
  });

  // フォーム送信
  dreamForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = dreamContentInput.value.trim();
    const title = dreamTitleInput.value.trim();

    if (!content) return;

    // UIをローディング状態に
    showResultState('loading');
    analyzeSubmitBtn.disabled = true;

    try {
      // 解析の実行
      const analysisResult = await analyzeDream(content, appState.apiKey);

      // 夢ログオブジェクトの生成
      const newDream = {
        id: 'dream_' + Date.now(),
        date: new Date().toISOString(),
        title: title || `${content.substring(0, 10)}...`,
        content: content,
        sleepQuality: appState.selectedSleepQuality,
        wakeupMood: appState.selectedWakeupMood,
        interpretation: analysisResult.interpretation,
        tags: analysisResult.tags,
        advice: analysisResult.advice,
        score: analysisResult.score
      };

      // 状態に追加して保存
      appState.dreams.unshift(newDream);
      saveDreamsToStorage();

      // UIの更新
      displayResult(analysisResult);
      renderAll();

      // フォームのリセット
      dreamForm.reset();
      resetFormSelectors();

    } catch (error) {
      console.error(error);
      alert('解析中にエラーが発生しました。時間をおいてもう一度お試しください。');
      showResultState('initial');
    } finally {
      analyzeSubmitBtn.disabled = false;
    }
  });

  // モーダルの開閉
  openSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
  });

  closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.remove('active');
  });

  // モーダルの外側をクリックして閉じる
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove('active');
    }
  });

  // APIキーの保存
  saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
      appState.apiKey = key;
      localStorage.setItem('dream_analyzer_api_key', key);
      deleteKeyBtn.style.display = 'inline-block';
      alert('APIキーを保存しました。');
    } else {
      alert('APIキーを入力してください。');
    }
  });

  // APIキーの削除
  deleteKeyBtn.addEventListener('click', () => {
    appState.apiKey = '';
    apiKeyInput.value = '';
    localStorage.removeItem('dream_analyzer_api_key');
    deleteKeyBtn.style.display = 'none';
    alert('APIキーを削除しました。');
  });

  // データ全削除
  resetDataBtn.addEventListener('click', () => {
    if (confirm('すべての夢ログ履歴を削除しますか？この操作は取り消せません。')) {
      appState.dreams = [];
      saveDreamsToStorage();
      renderAll();
      showResultState('initial');
      settingsModal.classList.remove('active');
      alert('すべての履歴を削除しました。');
    }
  });

  // エクスポート
  exportDataBtn.addEventListener('click', () => {
    if (appState.dreams.length === 0) {
      alert('エクスポートするデータがありません。');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState.dreams, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `dream_logs_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  });

  // インポート
  importDataFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
      try {
        const importedDreams = JSON.parse(evt.target.result);
        if (Array.isArray(importedDreams)) {
          // 簡単なバリデーション
          const isValid = importedDreams.every(d => d.id && d.content && Array.isArray(d.tags));
          if (isValid) {
            // マージ（IDの重複を防ぐ）
            const existingIds = new Set(appState.dreams.map(d => d.id));
            const newDreams = importedDreams.filter(d => !existingIds.has(d.id));
            appState.dreams = [...newDreams, ...appState.dreams];
            
            // 日付順にソート (降順)
            appState.dreams.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            saveDreamsToStorage();
            renderAll();
            alert(`${newDreams.length}件の夢ログを新しくインポートしました。`);
            settingsModal.classList.remove('active');
          } else {
            alert('JSONファイルの構造が正しくありません。');
          }
        } else {
          alert('JSONファイルのデータ構造が無効です。');
        }
      } catch (err) {
        alert('JSONファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    // ファイル入力をリセットして同じファイルを再選択可能にする
    importDataFile.value = '';
  });

  // 検索・フィルタリングのハンドリング
  searchInput.addEventListener('input', () => {
    appState.filters.search = searchInput.value.trim().toLowerCase();
    renderFilteredHistory();
    updateFilterClearButtonVisibility();
  });

  filterTagSelect.addEventListener('change', () => {
    appState.filters.tag = filterTagSelect.value;
    renderFilteredHistory();
    updateFilterClearButtonVisibility();
  });

  filterMoodSelect.addEventListener('change', () => {
    appState.filters.mood = filterMoodSelect.value;
    renderFilteredHistory();
    updateFilterClearButtonVisibility();
  });

  clearFiltersBtn.addEventListener('click', () => {
    appState.filters.search = '';
    appState.filters.tag = '';
    appState.filters.mood = '';
    searchInput.value = '';
    filterTagSelect.value = '';
    filterMoodSelect.value = '';
    renderFilteredHistory();
    updateFilterClearButtonVisibility();
  });

  // 履歴カードのインタラクション（展開/折りたたみ、削除）
  dreamLogsContainer.addEventListener('click', (e) => {
    const card = e.target.closest('.dream-card');
    if (!card) return;

    // 削除ボタンの場合
    if (e.target.classList.contains('delete-btn')) {
      e.stopPropagation(); // 展開イベントを防ぐ
      const id = card.dataset.id;
      if (confirm('この夢ログを削除しますか？')) {
        appState.dreams = appState.dreams.filter(d => d.id !== id);
        saveDreamsToStorage();
        renderAll();
      }
      return;
    }

    // トグル展開
    card.classList.toggle('expanded');
  });
}

// フォーム選択肢のリセット
function resetFormSelectors() {
  appState.selectedSleepQuality = 1;
  appState.selectedWakeupMood = 'positive';

  Array.from(sleepQualitySelector.children).forEach((btn, index) => {
    btn.classList.toggle('active', index === 0);
  });

  Array.from(wakeupMoodSelector.children).forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mood === 'positive');
  });
}

// 結果表示状態の制御
function showResultState(state) {
  resultStateInitial.style.display = state === 'initial' ? 'flex' : 'none';
  resultStateLoading.style.display = state === 'loading' ? 'flex' : 'none';
  resultStateSuccess.style.display = state === 'success' ? 'block' : 'none';
}

// 解析結果を描画する
function displayResult(result) {
  showResultState('success');

  // スコア
  resultScoreNum.textContent = result.score;
  resultScoreFill.style.width = `${result.score}%`;

  // スコアによる塗り色変更
  if (result.score >= 75) {
    resultScoreFill.style.backgroundColor = 'var(--color-semantic-success)';
  } else if (result.score <= 35) {
    resultScoreFill.style.backgroundColor = 'var(--color-accent-magenta)';
  } else {
    resultScoreFill.style.backgroundColor = 'var(--color-primary)';
  }

  // タグ
  resultTagsContainer.innerHTML = '';
  result.tags.forEach(tag => {
    const badge = document.createElement('span');
    badge.className = 'tag-badge';
    badge.dataset.tag = tag;
    badge.textContent = tag;
    resultTagsContainer.appendChild(badge);
  });

  // 解釈とアドバイス
  resultInterpretation.textContent = result.interpretation;
  resultAdvice.textContent = result.advice;
}

// --- 画面全体の再描画 ---
function renderAll() {
  renderFilteredHistory();
  renderStatistics();
}

// フィルター解除ボタンの表示切替
function updateFilterClearButtonVisibility() {
  const hasFilter = appState.filters.search !== '' || appState.filters.tag !== '' || appState.filters.mood !== '';
  clearFiltersBtn.style.display = hasFilter ? 'inline-block' : 'none';
}

// フィルタリングされた履歴一覧の描画
function renderFilteredHistory() {
  const filtered = appState.dreams.filter(dream => {
    // 検索語マッチ
    const searchMatch = !appState.filters.search || 
      dream.title.toLowerCase().includes(appState.filters.search) || 
      dream.content.toLowerCase().includes(appState.filters.search) || 
      dream.tags.some(t => t.toLowerCase().includes(appState.filters.search)) ||
      dream.interpretation.toLowerCase().includes(appState.filters.search);

    // タグマッチ
    const tagMatch = !appState.filters.tag || dream.tags.includes(appState.filters.tag);

    // 気分マッチ
    const moodMatch = !appState.filters.mood || dream.wakeupMood === appState.filters.mood;

    return searchMatch && tagMatch && moodMatch;
  });

  // 件数の表示
  historyCountLabel.textContent = `全 ${filtered.length} 件のログ` + (appState.dreams.length !== filtered.length ? ` (フィルター適用中 / 総数: ${appState.dreams.length}件)` : '');

  // コンテナのクリア
  dreamLogsContainer.innerHTML = '';

  if (filtered.length === 0) {
    dreamLogsContainer.innerHTML = `
      <div class="loading-indicator" style="grid-column: 1 / -1; padding: var(--spacing-xxl) 0;">
        <p class="body-text">条件に該当する夢ログが見つかりませんでした。</p>
      </div>
    `;
    return;
  }

  filtered.forEach(dream => {
    const card = document.createElement('article');
    card.className = 'dream-card';
    card.dataset.id = dream.id;

    // 日付のフォーマット
    const dateObj = new Date(dream.date);
    const dateStr = `${dateObj.getFullYear()}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${String(dateObj.getDate()).padStart(2, '0')} ${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;

    // 気分のテキスト変換
    const moodText = dream.wakeupMood === 'positive' ? '😊 スッキリ' : dream.wakeupMood === 'neutral' ? '😐 普通' : '😓 モヤモヤ';

    // タグバッジの生成
    const tagsHTML = dream.tags.map(tag => `<span class="tag-badge" data-tag="${tag}">${tag}</span>`).join('');

    card.innerHTML = `
      <div class="dream-card-header">
        <div>
          <span class="dream-date">${dateStr}</span>
          <h3 class="dream-card-title">${escapeHTML(dream.title)}</h3>
        </div>
        <span class="caption" style="font-size: 10px; background-color: var(--color-primary); color: var(--color-on-primary); padding: 4px 8px; border-radius: var(--rounded-sm);">トーン: ${dream.score}</span>
      </div>
      <div class="dream-card-meta">
        <span>睡眠の質: ${dream.sleepQuality}</span>
        <span>目覚め: ${moodText}</span>
      </div>
      <p class="dream-card-text">${escapeHTML(dream.content)}</p>
      <div class="dream-card-interpretation">
        <span class="caption" style="color: #666; display: block; margin-bottom: var(--spacing-xs);">AIの深層心理解釈</span>
        <p style="white-space: pre-line; line-height: 1.5; color: #111;">${escapeHTML(dream.interpretation)}</p>
        <div style="margin-top: var(--spacing-md); padding-top: var(--spacing-sm); border-top: 1px dashed var(--color-hairline); font-size: var(--font-size-body-sm);">
          <strong>現実へのアドバイス:</strong> ${escapeHTML(dream.advice)}
        </div>
      </div>
      <div class="tag-cloud">
        ${tagsHTML}
      </div>
      <div class="card-actions">
        <span class="caption" style="color: #777; cursor: pointer;">タップで解釈をトグル</span>
        <button class="delete-btn">削除</button>
      </div>
    `;

    dreamLogsContainer.appendChild(card);
  });
}

// 統計ダッシュボードの更新
function renderStatistics() {
  const total = appState.dreams.length;
  statTotalDreams.textContent = total;

  if (total === 0) {
    statAvgSleep.textContent = '0.0';
    statPctLucky.textContent = '0%';
    statPctWarning.textContent = '0%';
    statPctStress.textContent = '0%';
    statsTagsList.innerHTML = '<p class="body-sm" style="color: rgba(255,255,255,0.6);">ログがありません。</p>';
    sleepTrendChart.innerHTML = '<div style="width:100%; text-align:center; color: rgba(255,255,255,0.4); font-family: var(--font-mono); font-size:12px; padding-bottom: 20px;">データなし</div>';
    return;
  }

  // 1. 平均睡眠の質
  const sumSleep = appState.dreams.reduce((acc, curr) => acc + curr.sleepQuality, 0);
  statAvgSleep.textContent = (sumSleep / total).toFixed(1);

  // 2. 吉夢、警告夢、ストレス率の算出
  let luckyCount = 0;
  let warningCount = 0;
  let stressCount = 0;

  appState.dreams.forEach(d => {
    if (d.tags.includes('吉夢') || d.score >= 75) luckyCount++;
    if (d.tags.includes('警告夢') || d.score <= 35) warningCount++;
    if (d.tags.includes('ストレス')) stressCount++;
  });

  statPctLucky.textContent = `${Math.round((luckyCount / total) * 100)}%`;
  statPctWarning.textContent = `${Math.round((warningCount / total) * 100)}%`;
  statPctStress.textContent = `${Math.round((stressCount / total) * 100)}%`;

  // 3. 頻出タグの抽出 (Top 5)
  const tagCounts = {};
  appState.dreams.forEach(d => {
    d.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });

  const sortedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (sortedTags.length > 0) {
    statsTagsList.innerHTML = '';
    const maxCount = sortedTags[0][1];
    sortedTags.forEach(([tag, count]) => {
      const pct = Math.round((count / maxCount) * 100);
      const row = document.createElement('div');
      row.className = 'stat-metric-row';
      row.innerHTML = `
        <span style="min-width: 80px;">${tag}</span>
        <div class="stat-metric-bar-bg">
          <div class="stat-metric-bar-fill" style="width: ${pct}%;"></div>
        </div>
        <span class="stat-number">${count}回</span>
      `;
      statsTagsList.appendChild(row);
    });
  } else {
    statsTagsList.innerHTML = '<p class="body-sm" style="color: rgba(255,255,255,0.6);">タグデータがありません。</p>';
  }

  // 4. 時系列グラフの描画 (直近最大15件)
  // 直近15件のデータを「古い順」に並べる（グラフは左から右へ時系列が進むため）
  const chartDreams = [...appState.dreams].slice(0, 15).reverse();
  sleepTrendChart.innerHTML = '';

  chartDreams.forEach(d => {
    const bar = document.createElement('div');
    bar.className = 'sleep-chart-bar';
    
    // 高さは睡眠の質 (1-5) を 0-100% にマッピング
    const heightPercent = (d.sleepQuality / 5) * 100;
    bar.style.height = `${heightPercent}%`;

    // トーンスコアによるカラーリング
    if (d.score >= 75) {
      bar.style.backgroundColor = 'var(--color-block-mint)';
    } else if (d.score <= 35) {
      bar.style.backgroundColor = 'var(--color-block-pink)';
    } else {
      bar.style.backgroundColor = 'var(--color-block-lilac)';
    }

    // ツールチップの設定
    const dateObj = new Date(d.date);
    const dateString = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
    const tooltipText = `${dateString} | 睡眠の質: ${d.sleepQuality} | トーン: ${d.score} | 「${d.title.substring(0, 8)}...」`;
    bar.setAttribute('data-tooltip', tooltipText);

    sleepTrendChart.appendChild(bar);
  });
}

// HTMLエスケープユーティリティ
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ドキュメントロードで起動
document.addEventListener('DOMContentLoaded', init);
