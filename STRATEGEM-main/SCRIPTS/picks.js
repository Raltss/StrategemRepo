fetch('../JSON/picks.json')
  .then(response => response.json())
  .then(champions => {
      const filterButtons = document.querySelectorAll('.filter-button');
      const roleDropdown = document.getElementById('role-filter');
  
      function renderChampionsByRole(role) {
          const mostPickedTable = document.querySelector('.container#cont-one .champion-table tbody');
          const leastPickedTable = document.querySelector('.container#cont-two .champion-table tbody');
          
          mostPickedTable.innerHTML = '';
          leastPickedTable.innerHTML = '';
  
          const filteredChampions = champions.filter(champion => champion.roles.includes(role));

        filteredChampions.sort((a, b) => {
            const pickRateDiff = parseFloat(b.pick_rate) - parseFloat(a.pick_rate);
            
            if (pickRateDiff === 0) {
              return parseInt(b.matches.replace(/,/g, '')) - parseInt(a.matches.replace(/,/g, ''));
            }
            
            return pickRateDiff;
          });
  
          filteredChampions.slice(0, 5).forEach((champion, index) => {
              const row = document.createElement('tr');
              row.innerHTML = `
                  <td class="rank">${index + 1}</td>
                  <td class="champ_icon"><img src="${champion.image}" alt="${champion.name}"></td>
                  <td class="champ_name">${champion.name}</td>
                  <td class="matches">${champion.matches}</td>
                  <td class="high-pick-rate">${champion.pick_rate}%</td>
              `;
              mostPickedTable.appendChild(row);

              const emptyRow = document.createElement('tr');
              emptyRow.classList.add('empty'); 
              emptyRow.innerHTML = `
                  <td colspan="5" style="height: 0px; opacity: 0; border: none; padding: 4px;"></td>
              `;
            mostPickedTable.appendChild(emptyRow);
       
          });

          
  
          filteredChampions.slice(-5).forEach((champion, index) => {
              const row = document.createElement('tr');
              row.innerHTML = `
                  <td class="rank">${5-index}</td>
                  <td class="champ_icon"><img src="${champion.image}" alt="${champion.name}"></td>
                  <td class="champ_name">${champion.name}</td>
                  <td class="matches">${champion.matches}</td>
                  <td class="low-pick-rate">${champion.pick_rate}%</td>
              `;
              leastPickedTable.appendChild(row);

              const emptyRow1 = document.createElement('tr');
              emptyRow1.classList.add('empty1'); 
              emptyRow1.innerHTML = `
                  <td colspan="5" style="height: 0px; opacity: 0; border: none; padding: 4px;"></td>
              `;
              leastPickedTable.appendChild(emptyRow1);
          });
      }
  
      renderChampionsByRole('Mid Lane');
  
      filterButtons.forEach(button => {
          button.addEventListener('click', () => {
              filterButtons.forEach(btn => btn.classList.remove('active'));
              button.classList.add('active');
              const selectedRole = button.getAttribute('data-role');
              renderChampionsByRole(selectedRole);
          });
      });
  
      roleDropdown.addEventListener('change', (event) => {
          const selectedRole = event.target.value;
          renderChampionsByRole(selectedRole);
      });
  })
  .catch(error => console.error('Error fetching champion data:', error));
