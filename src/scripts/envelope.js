/*
 * 封筒宛名印刷 – コアロジック
 * 元実装（misohena/js_envelope_print）のロジックをそのまま流用し、
 * URL パラメータ対応とプリセットを追加したもの。
 *
 * グローバル関数（printEnvelope / applyPreset / showShareUrl）は
 * インラインの onclick から呼べるよう window に公開する。
 */

var PRESET = {
  to: {
    postcode: '',
    address: '',
    nameOrg: '',
    nameTitle: '',
    name: ''
  },
  from: {
    postcode: '',
    address: '',
    nameOrg: '',
    nameTitle: '',
    name: ''
  },
  paper: ''
};

var PAPER_SIZES = [
  { name: '長形1号', w: 142, h: 332, type: '定形外' },
  { name: '長形2号', w: 119, h: 277, type: '定形外' },
  { name: '長形3号', w: 120, h: 235, type: '定形', selected: true },
  { name: '長形4号', w: 90, h: 205, type: '定形' },
  { name: '長形5号', w: 90, h: 185, type: '定形' },
  { name: '長形8号', w: 119, h: 197, type: '定形' },
  { name: '長形13号', w: 105, h: 235, type: '定形' },
  { name: '長形14号', w: 95, h: 217, type: '定形' },
  { name: '長形30号', w: 92, h: 235, type: '定形' },
  { name: '長形40号', w: 90, h: 225, type: '定形' },

  { name: '角形0号', w: 287, h: 382, type: '定形外' },
  { name: '角形1号', w: 270, h: 382, type: '定形外' },
  { name: '角形2号', w: 240, h: 332, type: '定形外' },
  { name: '角形3号', w: 216, h: 277, type: '定形外' },
  { name: '角形4号', w: 197, h: 267, type: '定形外' },
  { name: '角形5号', w: 190, h: 240, type: '定形外' },
  { name: '角形6号', w: 162, h: 229, type: '定形外' },
  { name: '角形7号', w: 142, h: 205, type: '定形外' },
  { name: '角形8号', w: 119, h: 197, type: '定形' },
  { name: '角形20号', w: 229, h: 324, type: '定形外' },
  { name: '角形B3号', w: 375, h: 525, type: '定形外' },
  { name: '角形A3号', w: 335, h: 490, type: '定形外' },
  { name: '角形A4号', w: 228, h: 312, type: '定形外' }
];

// HTML Utility
function removeChildren(elem) {
  while (elem.firstChild) { elem.removeChild(elem.firstChild); }
}
function appendChild(parent, child) {
  if (Array.isArray(child)) {
    for (var i = 0; i < child.length; ++i) {
      parent.appendChild(child[i]);
    }
  }
  else if (child instanceof Node) {
    parent.appendChild(child);
  }
  return parent;
}
function replaceChild(parent, child) {
  removeChildren(parent);
  return appendChild(parent, child);
}
function wrapElement(type, className, child) {
  var elem = appendChild(document.createElement(type), child);
  elem.className = className;
  return elem;
}
function wrapTextNode(str) {
  return document.createTextNode(str);
}
function createElement(type) {
  return document.createElement(type);
}

// PostCode
function makePostCodeDiv(postcodeStr, div) {
  var nums = postcodeStr.match(/[0-9]/g) || [];
  return replaceChild(
    div || createElement('div'),
    nums.slice(0, 7).map(function (s) { return wrapElement('span', 'pcn', wrapTextNode(s)); }));
}
function updatePostCode(form, viewDiv) {
  makePostCodeDiv(form.postcode.value, viewDiv);
}

// Text Processing
function makeVerticalTextArray(str) {
  str = str || '';
  var tokens = str.match(/\n|[0-9]+|[A-Za-z]|[^\n0-9A-Za-z]+/g);
  if (tokens) {
    return tokens.map(function (s) {
      if (s == '\n') {
        return document.createElement('br');
      }
      else if (/^[0-9]+|^[A-Za-z]$/.test(s)) {
        return wrapElement('span', 'tcy', wrapTextNode(s));
      }
      else {
        return wrapTextNode(s);
      }
    });
  }
  else {
    return [];
  }
}
function makeVerticalTextDiv(str, div) {
  replaceChild(div, makeVerticalTextArray(str));
  return div;
}

// Address
function updateAddress(form, viewDiv) {
  makeVerticalTextDiv(form.address.value, viewDiv);
}

// Name
function updateName(form, div) {
  var valueNameOrg = form.nameOrg.value;
  var valueNameTitle = form.nameTitle.value;
  var valueName = form.name.value;

  var arr = [];
  if (valueNameOrg) {
    arr.push(wrapElement('span', 'name-org', makeVerticalTextArray(valueNameOrg)));
  }
  if (valueNameTitle) {
    arr.push(wrapElement('span', 'name-title', makeVerticalTextArray(valueNameTitle)));
  }
  Array.prototype.push.apply(arr, makeVerticalTextArray(valueName));

  replaceChild(div, arr);
}

// Link input to view
function listenInput(inputElem, funUpdate) {
  inputElem.addEventListener('input', funUpdate, false);
}
function listenForm(form, postCodeElemId, addressElemId, nameElemId) {
  function upPostCode() {
    updatePostCode(form, document.getElementById(postCodeElemId));
  }
  function upAddress() {
    updateAddress(form, document.getElementById(addressElemId));
  }
  function upName() {
    updateName(form, document.getElementById(nameElemId));
  }

  listenInput(form.postcode, upPostCode);
  listenInput(form.address, upAddress);
  listenInput(form.nameOrg, upName);
  listenInput(form.nameTitle, upName);
  listenInput(form.name, upName);

  upPostCode();
  upAddress();
  upName();
}

// Paper Size
var paperSizeStyle = document.createElement('style');
document.head.appendChild(paperSizeStyle);
function setPaperSize(w, h) {
  paperSizeStyle.innerHTML = '@page {size: ' + w + 'mm ' + h + 'mm;} .envelope { width: ' + w + 'mm; height: ' + h + 'mm;}';
}
function initPaperSelector() {
  var select = document.forms.paper.size;
  for (var i = 0; i < PAPER_SIZES.length; ++i) {
    var opt = document.createElement('option');
    opt.value = PAPER_SIZES[i].w + ' ' + PAPER_SIZES[i].h;
    opt.innerText = PAPER_SIZES[i].name + '(' + PAPER_SIZES[i].w + 'x' + PAPER_SIZES[i].h + ')';
    if (PRESET.paper) {
      if (PAPER_SIZES[i].name === PRESET.paper) {
        opt.selected = true;
      }
    }
    else if (PAPER_SIZES[i].selected) {
      opt.selected = true;
    }
    select.appendChild(opt);
  }
  function update() {
    var wh = select.value.split(' ');
    if (wh && wh.length == 2) {
      setPaperSize(wh[0], wh[1]);
    }
  }
  select.addEventListener('input', update, false);
  update();
}

// Apply PRESET to form inputs
function applyPreset() {
  function fill(form, vals) {
    form.postcode.value = vals.postcode || '';
    form.address.value = vals.address || '';
    form.nameOrg.value = vals.nameOrg || '';
    form.nameTitle.value = vals.nameTitle || '';
    form.name.value = vals.name || '';
  }
  fill(document.forms.to, PRESET.to);
  fill(document.forms.from, PRESET.from);
}

// URL パラメータで宛先・送り主・用紙を上書きする
function applyUrlParams() {
  var params = new URLSearchParams(window.location.search);
  ['to', 'from'].forEach(function (side) {
    ['postcode', 'address', 'nameOrg', 'nameTitle', 'name'].forEach(function (field) {
      var key = side + '_' + field;
      if (params.has(key)) {
        PRESET[side][field] = params.get(key);
      }
    });
  });
  if (params.has('paper')) {
    PRESET.paper = params.get('paper');
  }
}

function onLoad() {
  applyUrlParams();
  applyPreset();
  listenForm(document.forms.to, 'to-postcode', 'to-address', 'to-name');
  listenForm(document.forms.from, 'from-postcode', 'from-address', 'from-name');
  initPaperSelector();
}

// ボタン用（グローバルに公開）
window.applyPreset = function () {
  applyPreset();
  ['to', 'from'].forEach(function (k) {
    var form = document.forms[k];
    form.postcode.dispatchEvent(new Event('input'));
    form.address.dispatchEvent(new Event('input'));
    form.nameOrg.dispatchEvent(new Event('input'));
  });
};
window.printEnvelope = function () { window.print(); };

// 現在の入力値から、同じ状態を再現するURLを作る
window.buildShareUrl = function () {
  var params = new URLSearchParams();
  ['to', 'from'].forEach(function (side) {
    var form = document.forms[side];
    ['postcode', 'address', 'nameOrg', 'nameTitle', 'name'].forEach(function (field) {
      var v = form[field].value;
      if (v) { params.set(side + '_' + field, v); }
    });
  });
  var opt = document.forms.paper.size.selectedOptions[0];
  if (opt) {
    var name = opt.innerText.replace(/\(.*\)$/, '');
    params.set('paper', name);
  }
  return window.location.origin + window.location.pathname + '?' + params.toString();
};
window.showShareUrl = function () {
  var url = window.buildShareUrl();
  var box = document.getElementById('share-url');
  box.value = url;
  box.style.display = 'block';
  box.select();
  try { document.execCommand('copy'); box.nextElementSibling.textContent = '（コピーしました）'; }
  catch (e) { box.nextElementSibling.textContent = ''; }
};

window.addEventListener('load', onLoad, false);
