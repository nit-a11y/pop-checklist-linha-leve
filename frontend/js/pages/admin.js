document.addEventListener('DOMContentLoaded', async () => {
  // 0. VERIFICAÇÃO DE PERMISSÃO
  const user = await Auth.checkLogin();
  if (!user) return;

  const isAdmin = user.role === 'admin';

  // Ajustar Interface baseada no Role
  if (isAdmin) {
    document.getElementById('pageTitle').textContent = "Painel Administrativo (Geral)";
    document.getElementById('userRoleDisplay').textContent = `Logado como: ${user.name} | Acesso Total`;
    document.getElementById('filtroMecanico').classList.remove('hidden');
  } else {
    // Mecânico: Vê Checklists e Manutenção. Oculta apenas Templates e Equipamentos.
    document.getElementById('btnTabTemplates').classList.add('hidden');
    document.getElementById('btnTabEquipments').classList.add('hidden');
    // document.getElementById('btnTabMaintenance').classList.add('hidden'); // REMOVIDO: Mecânico agora vê manutenção
    document.getElementById('filtroMecanico').classList.add('hidden');
    
    document.getElementById('pageTitle').textContent = "Meus Checklists";
    document.getElementById('userRoleDisplay').textContent = `Histórico de: ${user.name}`;
  }

  // Verificar se há parâmetro de URL para abrir aba específica
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab');

  // --- NAVEGAÇÃO ENTRE ABAS ---
  const tabs = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('section');

  function activateTab(tabId) {
    // Se não for admin e tentar acessar abas proibidas, ignora
    if (!isAdmin && (tabId === 'tab-templates' || tabId === 'tab-equipments')) return;
    
    // Atualiza classes
    tabs.forEach(t => t.classList.remove('active'));
    sections.forEach(s => s.classList.add('hidden'));

    // Encontra o botão e a seção
    const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    const section = document.getElementById(tabId);

    if (btn && section) {
        btn.classList.add('active');
        section.classList.remove('hidden');

        if(tabId === 'tab-maintenance') {
            loadMaintenanceHistory();
        }
    }
  }

  tabs.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  // --- INICIALIZAÇÃO ---
  if (initialTab) {
      activateTab(initialTab);
  } else {
      // Padrão: Checklists
      activateTab('tab-checklists');
  }

  loadChecklists();
  
  if (isAdmin) {
    loadTemplates(); 
    loadEquipments();
  }

  // ============================================
  // 1. LÓGICA DE CHECKLISTS
  // ============================================
  let allChecklists = [];

  async function loadChecklists() {
    let rawList = await api.get('/api/checklists') || [];
    
    if (isAdmin) {
      allChecklists = rawList;
    } else {
      const userName = user.name.toLowerCase();
      allChecklists = rawList.filter(c => c.responsavel.toLowerCase() === userName);
    }

    renderChecklistsTable(allChecklists);
  }

  function renderChecklistsTable(list) {
    const tbody = document.getElementById('checklistTableBody');
    tbody.innerHTML = '';
    
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;">Nenhum checklist encontrado.</td></tr>';
      return;
    }

    list.forEach(c => {
      const tr = document.createElement('tr');
      const dataFormatada = new Date(c.created_at).toLocaleDateString() + ' ' + new Date(c.created_at).toLocaleTimeString().slice(0,5);
      const img = c.equipment_image ? c.equipment_image : 'https://placehold.co/100?text=Sem+Foto';
      
      tr.innerHTML = `
        <td><img src="${img}" style="width:50px; height:50px; object-fit:cover; border-radius: 4px;" onerror="this.src='https://placehold.co/50?text=Erro'"></td>
        <td>${c.patrimonio}</td>
        <td>${c.equipment_name}</td>
        <td>${dataFormatada}</td>
        <td><strong>${c.responsavel}</strong></td>
        <td>
          <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;" onclick="printChecklist(${c.id})">🖨️ Detalhes</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  const filterInputs = ['filtroPatrimonio', 'filtroMecanico', 'filtroData'];
  filterInputs.forEach(id => {
    const el = document.getElementById(id);
    if(el) el.addEventListener('input', applyFilters);
  });

  document.getElementById('btnLimparFiltros').addEventListener('click', () => {
    filterInputs.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.value = '';
    });
    renderChecklistsTable(allChecklists);
  });

  function applyFilters() {
    const pat = document.getElementById('filtroPatrimonio').value.toLowerCase();
    const inputMec = document.getElementById('filtroMecanico');
    const mec = (!inputMec.classList.contains('hidden')) ? inputMec.value.toLowerCase() : '';
    const data = document.getElementById('filtroData').value;

    const filtered = allChecklists.filter(c => {
      const matchPat = c.patrimonio.toLowerCase().includes(pat);
      const matchMec = c.responsavel.toLowerCase().includes(mec);
      let matchData = true;
      if (data) {
        const cDate = new Date(c.created_at).toISOString().split('T')[0];
        matchData = cDate === data;
      }
      return matchPat && matchMec && matchData;
    });

    renderChecklistsTable(filtered);
  }

  // --- IMPRESSÃO / DETALHES ---
  window.printChecklist = async (id) => {
    try {
        const data = await api.get(`/checklists/${id}`);
        
        if (!data || data.error) {
            console.error("Erro API:", data);
            return alert("Erro ao carregar checklist. Tente atualizar o banco de dados.");
        }
        
        const c = data.checklist;
        const answers = data.answers;

        let itemsHtml = '';
        let maintenanceAlert = '';

        answers.forEach(a => {
            let color = '#333';
            let bgColor = 'transparent';
            
            if (a.answer && a.answer.includes('Troca Realizada')) {
                color = 'white';
                bgColor = 'green';
                maintenanceAlert = '<div style="background:#d1fae5; border:1px solid green; padding:10px; margin-bottom:10px; color:green; text-align:center;">🛠️ MANUTENÇÃO PREVENTIVA REGISTRADA NESTE CHECKLIST</div>';
            } else if (a.answer && (a.answer.includes('Precisa Trocar') || a.answer === 'AVARIA')) {
                color = 'red';
                if (a.answer.includes('Precisa Trocar')) {
                    maintenanceAlert = '<div style="background:#fee2e2; border:1px solid red; padding:10px; margin-bottom:10px; color:red; text-align:center;">⚠️ ATENÇÃO: TROCA DE ÓLEO NECESSÁRIA</div>';
                }
            } else if (a.answer === 'OK') {
                color = 'green';
            }

            itemsHtml += `
                <tr>
                    <td style="padding:8px; border:1px solid #ccc; width: 30%;">${a.label}</td>
                    <td style="padding:8px; border:1px solid #ccc; font-weight:bold; color:${color}; background-color:${bgColor === 'green' ? '#22c55e' : bgColor === 'red' ? '#ef4444' : 'transparent'}; width: 20%;">${a.answer}</td>
                    <td style="padding:8px; border:1px solid #ccc; width: 50%;">${a.obs || ''}</td>
                </tr>
            `;
        });

        const html = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px;">
               <div>
                 <h1 style="margin:0; color: #d70b0b;">Nordeste Locações - Checklist</h1>
               </div>
               <div style="text-align:right;">
                  <strong>ID:</strong> #${c.id}<br>
                  <strong>Data:</strong> ${new Date(c.created_at).toLocaleString()}
               </div>
            </div>
            
            <div style="margin: 20px 0; background: #f9f9f9; padding: 15px; border-radius: 8px;">
               <p style="margin:5px 0;"><strong>Equipamento:</strong> ${c.equipment_name}</p>
               <p style="margin:5px 0;"><strong>Patrimônio:</strong> ${c.patrimonio}</p>
               <p style="margin:5px 0;"><strong>Responsável Técnico:</strong> ${c.responsavel}</p>
            </div>

            ${maintenanceAlert}

            <h3>Itens Verificados</h3>
            <table style="width:100%; border-collapse:collapse;">
               <thead>
                 <tr style="background:#eee;">
                   <th style="padding:8px; text-align:left; border:1px solid #ccc;">Item</th>
                   <th style="padding:8px; text-align:left; border:1px solid #ccc;">Status</th>
                   <th style="padding:8px; text-align:left; border:1px solid #ccc;">Observações</th>
                 </tr>
               </thead>
               <tbody>${itemsHtml}</tbody>
            </table>
        `;

        document.getElementById('checklistModalBody').innerHTML = html;
        document.getElementById('checklistModal').classList.add('active');
    } catch (e) {
        alert("Erro ao gerar detalhes.");
    }
  };

  window.closeChecklistModal = () => {
    document.getElementById('checklistModal').classList.remove('active');
  };

  window.printFromModal = () => {
    const content = document.getElementById('checklistModalBody').innerHTML;
    const win = window.open('', '', 'width=900,height=700');
    win.document.write(`
      <html>
        <head><title>Imprimir Checklist</title>
        <style>body{font-family:sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}</style>
        </head>
        <body>${content}<script>window.print();</script></body>
      </html>
    `);
    win.document.close();
  };

  // Fechar modal ao clicar fora
  document.getElementById('checklistModal').addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closeChecklistModal();
    }
  });

  // ============================================
  // 2. LÓGICA DE HISTÓRICO DE MANUTENÇÃO (ATUALIZADA)
  // ============================================
  let maintenanceCache = []; // Cache para filtro local

  async function loadMaintenanceHistory() {
    const container = document.getElementById('maintenanceContainer');
    container.innerHTML = '<div style="text-align:center; width:100%;">Carregando histórico...</div>';
    
    // Busca dados
    maintenanceCache = await api.get('/api/admin/maintenance_history') || [];
    
    renderMaintenanceCards(maintenanceCache);
  }
  
  // Listener para a barra de pesquisa de manutenção
  document.getElementById('filtroManutencao').addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      
      const filtered = maintenanceCache.filter(item => {
          return item.patrimonio.toLowerCase().includes(term) || 
                 (item.equipment_name && item.equipment_name.toLowerCase().includes(term));
      });
      
      renderMaintenanceCards(filtered);
  });

  function renderMaintenanceCards(records) {
    const container = document.getElementById('maintenanceContainer');
    container.innerHTML = '';

    if (records.length === 0) {
      container.innerHTML = '<div style="text-align:center; width:100%; color:#666;">Nenhum registro encontrado.</div>';
      return;
    }

    // Agrupar por Patrimônio
    const grouped = {};
    records.forEach(r => {
      if (!grouped[r.patrimonio]) {
        grouped[r.patrimonio] = {
          info: { 
            name: r.equipment_name, 
            image: r.equipment_image 
          },
          history: []
        };
      }
      grouped[r.patrimonio].history.push(r);
    });

    // Renderizar Cards
    Object.keys(grouped).forEach(patrimonio => {
      const group = grouped[patrimonio];
      const history = group.history;
      // Assume que vem ordenado DESC da API
      const lastChange = new Date(history[0].created_at); 
      
      const nextChange = new Date(lastChange);
      nextChange.setMonth(nextChange.getMonth() + 3);
      
      const today = new Date();
      const diffTime = nextChange - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let statusHtml = '';
      let statusClass = '';
      
      if (diffDays < 0) {
        statusClass = 'background: #b91c1c;'; // Red
        statusHtml = `⚠️ ATRASADO (${Math.abs(diffDays)} dias)`;
      } else if (diffDays < 15) {
        statusClass = 'background: #d97706;'; // Yellow
        statusHtml = `⏳ ATENÇÃO (Vence em ${diffDays} dias)`;
      } else {
        statusClass = 'background: #15803d;'; // Green
        statusHtml = `✅ EM DIA (Vence em ${nextChange.toLocaleDateString()})`;
      }

      const card = document.createElement('div');
      card.className = 'maintenance-card';
      
      let historyItemsHtml = '';
      history.forEach(h => {
        historyItemsHtml += `
          <div class="history-item">
            <div style="font-size:0.85rem; color:#666;">${new Date(h.created_at).toLocaleDateString()} - ${h.responsavel}</div>
            <div style="font-weight:600;">${h.item_label}</div>
            <div style="font-size:0.9rem; font-style:italic;">"${h.obs || 'Sem observações'}"</div>
          </div>
        `;
      });

      card.innerHTML = `
        <div class="maint-header">
           <div>
             <h3 style="margin:0;">${patrimonio}</h3>
             <small style="color:#666;">${group.info.name || 'Equipamento'}</small>
           </div>
           <img src="${group.info.image || 'https://placehold.co/40'}" style="width:40px; height:40px; border-radius:50%; object-fit:cover;">
        </div>
        <div class="maint-status" style="${statusClass}">
           ${statusHtml}
        </div>
        <div class="maint-body">
           <h4 style="margin-bottom:10px; font-size:0.9rem; text-transform:uppercase; color:#888;">Últimas Trocas</h4>
           ${historyItemsHtml}
        </div>
      `;
      container.appendChild(card);
    });
  }

  // --- CRUD (Mantido) ---
  if (!isAdmin) return;

  const tplItemsContainer = document.getElementById('tplItemsContainer');
  let templatesCache = [];

  async function loadTemplates() {
    templatesCache = await api.get('/api/templates_list') || [];
    renderTemplatesList();
    updateEquipSelect();
  }

  function renderTemplatesList() {
    const el = document.getElementById('templatesList');
    el.innerHTML = '';
    templatesCache.forEach(t => {
      const div = document.createElement('div');
      div.className = 'crud-item';
      div.innerHTML = `
        <div>
          <strong>${t.name}</strong>
          <div style="font-size:0.8rem; color:#666;">${t.description || ''}</div>
        </div>
        <div>
          <button class="btn btn-outline" onclick="editTemplate(${t.id})" style="margin-right:5px;">✏️</button>
          <button class="btn btn-outline" style="color:red; border-color:red;" onclick="deleteTemplate(${t.id})">🗑️</button>
        </div>
      `;
      el.appendChild(div);
    });
  }

  document.getElementById('btnAddItem').onclick = () => addTplItemRow();

  function addTplItemRow(label = '', notes = '', type = 'standard') {
    const div = document.createElement('div');
    div.className = 'tpl-item-row';
    div.innerHTML = `
      <select class="form-control item-type" style="width:120px;">
        <option value="standard" ${type === 'standard' ? 'selected' : ''}>Padrão</option>
        <option value="maintenance_oil" ${type === 'maintenance_oil' ? 'selected' : ''}>Óleo/Manut.</option>
      </select>
      <input type="text" class="form-control item-label" placeholder="Nome do item" value="${label}" required style="flex:2;">
      <input type="text" class="form-control item-notes" placeholder="Nota" value="${notes}" style="flex:1;">
      <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="color:red;">X</button>
    `;
    tplItemsContainer.appendChild(div);
  }

  document.getElementById('templateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('tplId').value;
    const name = document.getElementById('tplName').value;
    const description = document.getElementById('tplDesc').value;
    
    const items = [];
    document.querySelectorAll('.tpl-item-row').forEach(row => {
      items.push({
        item_type: row.querySelector('.item-type').value,
        label: row.querySelector('.item-label').value,
        notes: row.querySelector('.item-notes').value
      });
    });

    if (items.length === 0) return alert("Adicione pelo menos um item.");

    const payload = { name, description, items };
    let res;

    if (id) {
       res = await fetch(`/api/admin/templates/${id}`, {
         method: 'PUT',
         headers: {'Content-Type': 'application/json'},
         body: JSON.stringify(payload)
       });
    } else {
       res = await fetch(`/api/admin/templates`, {
         method: 'POST',
         headers: {'Content-Type': 'application/json'},
         body: JSON.stringify(payload)
       });
    }

    if (res.ok) {
      alert("Salvo com sucesso!");
      resetTemplateForm();
      loadTemplates();
    } else {
      alert("Erro ao salvar.");
    }
  });

  window.editTemplate = async (id) => {
    const data = await api.get(`/api/admin/templates/${id}`);
    if(!data) return;
    document.getElementById('tplId').value = data.id;
    document.getElementById('tplName').value = data.name;
    document.getElementById('tplDesc').value = data.description;
    tplItemsContainer.innerHTML = '';
    data.items.forEach(i => addTplItemRow(i.label, i.notes, i.item_type));
    document.getElementById('btnCancelTpl').style.display = 'inline-block';
    window.scrollTo(0,0);
  };

  window.deleteTemplate = async (id) => {
    if(!confirm("Tem certeza?")) return;
    await fetch(`/api/admin/templates/${id}`, { method: 'DELETE' });
    loadTemplates();
  };

  document.getElementById('btnCancelTpl').onclick = resetTemplateForm;

  function resetTemplateForm() {
    document.getElementById('templateForm').reset();
    document.getElementById('tplId').value = '';
    tplItemsContainer.innerHTML = '';
    addTplItemRow(); 
    document.getElementById('btnCancelTpl').style.display = 'none';
  }

  function updateEquipSelect() {
    const sel = document.getElementById('equipTemplateSelect');
    sel.innerHTML = '<option value="">Selecione...</option>';
    templatesCache.forEach(t => {
      sel.innerHTML += `<option value="${t.id}">${t.name}</option>`;
    });
  }

  async function loadEquipments() {
    const list = await api.get('/api/equipments') || [];
    const el = document.getElementById('equipList');
    el.innerHTML = '';
    list.forEach(eq => {
      const div = document.createElement('div');
      div.className = 'crud-item';
      div.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${eq.image || 'https://placehold.co/40'}" style="width:40px; height:40px; border-radius:4px; object-fit:cover;">
          <div>
            <strong>${eq.name}</strong><br>
            <small>Tpl: ${eq.default_template_name || '-'}</small>
          </div>
        </div>
        <div>
          <button class="btn btn-outline" onclick="editEquipment(${eq.id})" style="margin-right:5px;">✏️</button>
          <button class="btn btn-outline" style="color:red; border-color:red;" onclick="deleteEquipment(${eq.id})">🗑️</button>
        </div>
      `;
      el.appendChild(div);
    });
  }

  document.getElementById('equipImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    const prev = document.getElementById('equipPreview');
    if (file) {
      prev.src = URL.createObjectURL(file);
      prev.style.display = 'block';
    } else {
      prev.style.display = 'none';
    }
  });

  document.getElementById('equipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const res = await fetch('/api/admin/equipments', { method: 'POST', body: formData });
    if (res.ok) {
        alert("Equipamento salvo!");
        resetEquipForm();
        loadEquipments();
    } else {
        alert("Erro ao salvar equipamento.");
    }
  });

  window.editEquipment = async (id) => {
    const eq = await api.get(`/admin/equipments/${id}`);
    if(!eq) return;
    document.getElementById('equipId').value = eq.id;
    document.getElementById('equipName').value = eq.name;
    document.getElementById('equipTemplateSelect').value = eq.default_template_id;
    const prev = document.getElementById('equipPreview');
    if(eq.image) {
        prev.src = eq.image;
        prev.style.display = 'block';
    } else {
        prev.style.display = 'none';
    }
    document.getElementById('btnCancelEquip').style.display = 'inline-block';
  };

  window.deleteEquipment = async (id) => {
    if(!confirm("Excluir equipamento?")) return;
    await fetch(`/api/admin/equipments/${id}`, { method: 'DELETE' });
    loadEquipments();
  };

  document.getElementById('btnCancelEquip').onclick = resetEquipForm;

  function resetEquipForm() {
      document.getElementById('equipForm').reset();
      document.getElementById('equipId').value = '';
      document.getElementById('equipPreview').style.display = 'none';
      document.getElementById('btnCancelEquip').style.display = 'none';
  }
});