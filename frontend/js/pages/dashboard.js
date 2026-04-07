document.addEventListener('DOMContentLoaded', async () => {
  // 1. Verificar Login (agora async)
  const user = await Auth.checkLogin();
  if (!user) return; // checkLogin redireciona se falhar

  // 2. Ajustar UI baseado no usuário
  document.getElementById('welcomeMsg').textContent = `Olá, ${user.name}`;
  
  const linkPainel = document.getElementById('linkPainel');
  if (user.role !== 'admin') {
    linkPainel.textContent = "Meus Checklists";
  }

  // 3. Carregar Equipamentos
  const listEl = document.getElementById('equipments-list');
  const equipments = await api.get('/api/equipments');
  
  listEl.innerHTML = '';
  
  if (!equipments || equipments.length === 0) {
    listEl.innerHTML = '<p>Nenhum equipamento cadastrado. Configure via banco de dados.</p>';
    return;
  }

  equipments.forEach(eq => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div style="height: 150px; background-color: #eee; display: flex; align-items: center; justify-content: center; overflow: hidden;">
        <img src="${eq.image || 'assets/images/placeholder.png'}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://placehold.co/600x400?text=Equipamento'">
      </div>
      <div class="card-body">
        <h3 style="margin-bottom: 0.5rem;">${eq.name}</h3>
        <p style="font-size: 0.85rem; color: #666; margin-bottom: 1rem;">Template: ${eq.default_template_name || 'Padrão'}</p>
        <a href="checklist.html?id=${eq.id}" class="btn btn-primary" style="width: 100%;">Iniciar Checklist</a>
      </div>
    `;
    listEl.appendChild(card);
  });
});