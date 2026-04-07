document.addEventListener('DOMContentLoaded', async () => {
  // Verificar login
  const user = await Auth.checkLogin();
  if (!user) return;

  document.getElementById('userDisplay').textContent = `Técnico: ${user.name}`;

  const urlParams = new URLSearchParams(window.location.search);
  const equipId = urlParams.get('id');
  
  if (!equipId) {
    alert("Equipamento não especificado.");
    window.location.href = 'index.html';
    return;
  }

  // Carregar dados
  const data = await api.get(`/equipments/${equipId}/template`);
  
  if (!data || !data.equipment) {
    alert("Erro ao carregar dados do equipamento.");
    return;
  }

  document.getElementById('equip-name').textContent = data.equipment.name;
  
  // Renderizar Itens
  const container = document.getElementById('checklist-items');
  let currentTemplateId = data.equipment.default_template_id;

  data.items.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'card';
    
    // HTML Base do Label
    let htmlContent = `
      <div class="card-body" style="display: flex; gap: 1rem; align-items: start; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 200px;">
          <span style="background: #eee; padding: 2px 6px; border-radius: 4px; font-size: 0.8rem;">#${item.ordinal}</span>
          <strong>${item.label}</strong>
          ${item.item_type === 'maintenance_oil' ? '<br><small style="color:#d70b0b; font-weight:bold;">⚠️ Item de Manutenção</small>' : ''}
        </div>
    `;

    // Lógica de Renderização Baseada no Tipo
    if (item.item_type === 'maintenance_oil') {
      // --- ITEM ESPECIAL: MANUTENÇÃO DE ÓLEO ---
      htmlContent += `
        <div style="flex: 2; background: #fff4f4; padding: 10px; border-radius: 8px; border: 1px dashed #d70b0b;">
          <!-- Hidden inputs para montar a resposta composta -->
          <input type="hidden" name="answer_${item.id}" id="ans_${item.id}">
          
          <div style="margin-bottom: 8px;">
            <label style="font-weight:600; font-size:0.9rem;">Nível do Óleo:</label>
            <div style="display:flex; gap:10px; margin-top:4px;">
               <label><input type="radio" name="oil_level_${item.id}" value="Normal" checked> Normal</label>
               <label><input type="radio" name="oil_level_${item.id}" value="Baixo"> Baixo</label>
               <label><input type="radio" name="oil_level_${item.id}" value="Critico"> Crítico</label>
            </div>
          </div>

          <div style="margin-bottom: 8px;">
            <label style="font-weight:600; font-size:0.9rem;">Ação Preventiva:</label>
            <div style="display:flex; gap:10px; margin-top:4px;">
               <label><input type="radio" name="oil_action_${item.id}" value="Nenhuma" checked> Nenhuma</label>
               <label><input type="radio" name="oil_action_${item.id}" value="Troca Necessaria"> Precisa Trocar</label>
               <label style="color:green; font-weight:bold;"><input type="radio" name="oil_action_${item.id}" value="Troca Realizada"> ✅ Troca Realizada</label>
            </div>
          </div>

          <input type="text" name="obs_${item.id}" placeholder="Observações da troca (km, horas, tipo óleo)..." class="form-control" style="font-size: 0.9rem;">
        </div>
      `;
    } else {
      // --- ITEM PADRÃO ---
      htmlContent += `
        <div style="flex: 1;">
          <select name="answer_${item.id}" class="form-control" style="margin-bottom: 0.5rem;" required>
            <option value="OK">✅ OK</option>
            <option value="AVARIA">❌ AVARIA</option>
            <option value="NAO_VERIFICADO">⚠️ NÃO VERIFICADO</option>
          </select>
          <input type="text" name="obs_${item.id}" placeholder="Observações" class="form-control" style="font-size: 0.9rem;">
        </div>
      </div>
    `;
    }

    itemEl.innerHTML = htmlContent;
    container.appendChild(itemEl);
  });

  // Handle Submit
  document.getElementById('checklist-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerText = "Enviando...";

    const formData = new FormData(e.target);
    const answers = [];
    const meta = {
      equipment_id: equipId,
      template_id: currentTemplateId,
      patrimonio: formData.get('patrimonio'),
      cliente_nome: 'Nordeste',
      responsavel: user.name,
      answers: []
    };

    // Processar cada item
    data.items.forEach(item => {
      let finalAnswer = "";
      
      if (item.item_type === 'maintenance_oil') {
        const level = document.querySelector(`input[name="oil_level_${item.id}"]:checked`).value;
        const action = document.querySelector(`input[name="oil_action_${item.id}"]:checked`).value;
        finalAnswer = `Nível: ${level} | Ação: ${action}`;
      } else {
        finalAnswer = formData.get(`answer_${item.id}`);
      }

      meta.answers.push({
        item_id: item.id,
        answer: finalAnswer,
        obs: formData.get(`obs_${item.id}`)
      });
      
      formData.delete(`answer_${item.id}`);
      formData.delete(`obs_${item.id}`);
      formData.delete(`oil_level_${item.id}`);
      formData.delete(`oil_action_${item.id}`);
    });
    
    formData.delete('patrimonio');
    formData.append('meta', JSON.stringify(meta));

    const result = await api.post('/api/checklists', formData, true);

    if (result && result.success) {
      alert("Checklist salvo com sucesso!");
      window.location.href = 'index.html';
    } else {
      alert("Erro ao salvar.");
      btn.disabled = false;
      btn.innerText = "Finalizar e Enviar Checklist";
    }
  });
});
