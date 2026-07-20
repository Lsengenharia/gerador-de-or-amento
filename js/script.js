let logoBase64 = null;
let contadorItens = 1;
document.addEventListener('DOMContentLoaded', function() {
    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('propostaData').value = hoje;
    const numeroAuto = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0') + '/' + new Date().getFullYear();
    document.getElementById('propostaNumero').value = numeroAuto;
    document.getElementById('empresaLogo').addEventListener('change', handleLogoUpload);
});
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            logoBase64 = e.target.result;
            const preview = document.getElementById('logoPreview');
            preview.innerHTML = '<img src="' + logoBase64 + '" alt="Logo" class="img-thumbnail">';
        };
        reader.readAsDataURL(file);
    }
}
function adicionarItem() {
    contadorItens++;
    const tbody = document.getElementById('corpoTabela');
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${tbody.children.length + 1}</td>
        <td><input type="text" class="form-control form-control-sm" placeholder="Descrição do item"></td>
        <td><input type="number" class="form-control form-control-sm qtd" value="1" min="1" onchange="calcularTotal()"></td>
        <td><input type="text" class="form-control form-control-sm" placeholder="un" value="un"></td>
        <td><input type="number" class="form-control form-control-sm valor" value="0" min="0" step="0.01" onchange="calcularTotal()"></td>
        <td class="total-item text-end fw-bold">R$ 0,00</td>
        <td><button class="btn btn-sm btn-danger" onclick="removerItem(this)"><i class="bi bi-trash"></i></button></td>
    `;
    tbody.appendChild(tr);
    atualizarNumeracao();
}
function removerItem(btn) {
    const tbody = document.getElementById('corpoTabela');
    if (tbody.children.length > 1) {
        btn.closest('tr').remove();
        atualizarNumeracao();
        calcularTotal();
    } else {
        alert('A tabela deve ter pelo menos um item.');
    }
}
function atualizarNumeracao() {
    const rows = document.querySelectorAll('#corpoTabela tr');
    rows.forEach((row, index) => {
        row.cells[0].textContent = index + 1;
    });
}
function calcularTotal() {
    const rows = document.querySelectorAll('#corpoTabela tr');
    let subtotal = 0;
    
    rows.forEach(row => {
        const qtd = parseFloat(row.querySelector('.qtd').value) || 0;
        const valor = parseFloat(row.querySelector('.valor').value) || 0;
        const total = qtd * valor;
        row.querySelector('.total-item').textContent = formatarMoeda(total);
        subtotal += total;
    });
    
    document.getElementById('subtotalValor').textContent = formatarMoeda(subtotal);
    calcularTotais();
}
function calcularTotais() {
    const subtotal = obterSubtotal();
    const desconto = parseFloat(document.getElementById('descontoValor').value) || 0;
    const total = subtotal - desconto;
    document.getElementById('totalGeral').textContent = formatarMoeda(Math.max(0, total));
}
function obterSubtotal() {
    const rows = document.querySelectorAll('#corpoTabela tr');
    let subtotal = 0;
    rows.forEach(row => {
        const qtd = parseFloat(row.querySelector('.qtd').value) || 0;
        const valor = parseFloat(row.querySelector('.valor').value) || 0;
        subtotal += qtd * valor;
    });
    return subtotal;
}
function formatarMoeda(valor) {
    return 'R$ ' + valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatarData(dataStr) {
    if (!dataStr) return '';
    const partes = dataStr.split('-');
    return partes[2] + '/' + partes[1] + '/' + partes[0];
}
function limparFormulario() {
    if (confirm('Tem certeza que deseja limpar todos os campos?')) {
        document.querySelectorAll('input[type="text"], input[type="email"], textarea').forEach(input => {
            input.value = '';
        });
        document.getElementById('propostaValidade').value = '15';
        document.getElementById('descontoValor').value = '0';
        logoBase64 = null;
        document.getElementById('logoPreview').innerHTML = '';
        document.getElementById('empresaLogo').value = '';
        const tbody = document.getElementById('corpoTabela');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td><input type="text" class="form-control form-control-sm" placeholder="Descrição do item"></td>
                <td><input type="number" class="form-control form-control-sm qtd" value="1" min="1" onchange="calcularTotal()"></td>
                <td><input type="text" class="form-control form-control-sm" placeholder="un" value="un"></td>
                <td><input type="number" class="form-control form-control-sm valor" value="0" min="0" step="0.01" onchange="calcularTotal()"></td>
                <td class="total-item text-end fw-bold">R$ 0,00</td>
                <td><button class="btn btn-sm btn-danger" onclick="removerItem(this)"><i class="bi bi-trash"></i></button></td>
            </tr>
        `;
        calcularTotais();
        const hoje = new Date().toISOString().split('T')[0];
        document.getElementById('propostaData').value = hoje;
        const numeroAuto = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0') + '/' + new Date().getFullYear();
        document.getElementById('propostaNumero').value = numeroAuto;
    }
}
async function gerarPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 15;
    const contentWidth = pageWidth - (margin * 2);
    let y = margin;
    const corPrimaria = [13, 110, 253];
    const corEscura = [33, 37, 41];
    const corMedia = [108, 117, 125];
    const corBorda = [222, 226, 230];
    pdf.setFillColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
    pdf.rect(0, 0, pageWidth, 35, 'F');
    if (logoBase64) {
        pdf.addImage(logoBase64, 'PNG', margin, 5, 25, 25);
    }
    const empresaNome = document.getElementById('empresaNome').value || 'Empresa';
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    const logoX = logoBase64 ? margin + 30 : margin;
    pdf.text(empresaNome, logoX, 15);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    const telefone = document.getElementById('empresaTelefone').value || '';
    const email = document.getElementById('empresaEmail').value || '';
    const contatoText = (telefone ? 'Tel: ' + telefone : '') + (email ? ' | ' + email : '');
    pdf.text(contatoText, logoX, 22);
    
    const endereco = document.getElementById('empresaEndereco').value || '';
    const cidade = document.getElementById('empresaCidade').value || '';
    const enderecoText = (endereco ? endereco : '') + (cidade ? ' - ' + cidade : '');
    pdf.text(enderecoText, logoX, 28);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    const propostaNumero = document.getElementById('propostaNumero').value || '';
    pdf.text('Proposta: ' + propostaNumero, pageWidth - margin - 55, 15);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const propostaData = formatarData(document.getElementById('propostaData').value);
    pdf.text('Data: ' + propostaData, pageWidth - margin - 55, 22);

    const validade = document.getElementById('propostaValidade').value || '15';
    pdf.text('Validade: ' + validade + ' dias', pageWidth - margin - 55, 28);

    y = 42;

    pdf.setFillColor(240, 248, 255);
    pdf.rect(margin, y, contentWidth, 8, 'F');
    pdf.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('DADOS DO CLIENTE', margin + 2, y + 5.5);
    y += 12;

    const clienteNome = document.getElementById('clienteNome').value || '';
    const clienteDocumento = document.getElementById('clienteDocumento').value || '';
    const clienteTelefone = document.getElementById('clienteTelefone').value || '';
    const clienteEmail = document.getElementById('clienteEmail').value || '';
    const clienteEndereco = document.getElementById('clienteEndereco').value || '';
    const clienteCidade = document.getElementById('clienteCidade').value || '';

    pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Cliente:', margin, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clienteNome, margin + 25, y);
    y += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.text('CPF/CNPJ:', margin, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clienteDocumento, margin + 25, y);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Telefone:', margin + 90, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clienteTelefone, margin + 115, y);
    y += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.text('Endereço:', margin, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clienteEndereco + (clienteCidade ? ' - ' + clienteCidade : ''), margin + 25, y);
    y += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.text('E-mail:', margin, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clienteEmail, margin + 25, y);
    y += 10;

    const descricao = document.getElementById('propostaDescricao').value || '';
    if (descricao) {
        pdf.setFillColor(240, 248, 255);
        pdf.rect(margin, y, contentWidth, 8, 'F');
        pdf.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ESCOPO DO SERVIÇO', margin + 2, y + 5.5);
        y += 12;

        pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        const linhasDesc = pdf.splitTextToSize(descricao, contentWidth);
        pdf.text(linhasDesc, margin, y);
        y += (linhasDesc.length * 4.5) + 8;
    }

    pdf.setFillColor(240, 248, 255);
    pdf.rect(margin, y, contentWidth, 8, 'F');
    pdf.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ITENS DO ORÇAMENTO', margin + 2, y + 5.5);
    y += 12;

    const colX = [margin, margin + 8, margin + 85, margin + 105, margin + 130, margin + 155];
    const colW = [8, 77, 20, 25, 25, 25];
    
    pdf.setFillColor(230, 230, 230);
    pdf.rect(margin, y, contentWidth, 7, 'F');
    
    pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.text('#', colX[0], y + 5);
    pdf.text('DESCRIÇÃO', colX[1], y + 5);
    pdf.text('QTD', colX[2] + 5, y + 5);
    pdf.text('UNIDADE', colX[3], y + 5);
    pdf.text('V. UNIT.', colX[4], y + 5);
    pdf.text('TOTAL', colX[5], y + 5);
    y += 7;

    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    const rows = document.querySelectorAll('#corpoTabela tr');
    
    rows.forEach((row, index) => {
        if (index % 2 === 0) {
            pdf.setFillColor(250, 250, 250);
            pdf.rect(margin, y, contentWidth, 7, 'F');
        }

        const descricao = row.querySelector('td:nth-child(2) input')?.value || '';
        const qtd = row.querySelector('.qtd')?.value || '1';
        const unidade = row.querySelector('td:nth-child(4) input')?.value || 'un';
        const valor = parseFloat(row.querySelector('.valor')?.value) || 0;
        const total = qtd * valor;

        pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
        pdf.text(String(index + 1), colX[0], y + 5);
        const descTrunc = descricao.substring(0, 40);
        pdf.text(descTrunc, colX[1], y + 5);
        
        pdf.text(qtd, colX[2] + 7, y + 5);
        pdf.text(unidade, colX[3], y + 5);
        pdf.text('R$ ' + valor.toFixed(2).replace('.', ','), colX[4], y + 5);
        pdf.text('R$ ' + total.toFixed(2).replace('.', ','), colX[5], y + 5);
        y += 7;
    });
    pdf.setDrawColor(corBorda[0], corBorda[1], corBorda[2]);
    pdf.rect(margin, y - (rows.length * 7), contentWidth, rows.length * 7);
    y += 5;
    const subtotal = obterSubtotal();
    const desconto = parseFloat(document.getElementById('descontoValor').value) || 0;
    const totalGeral = Math.max(0, subtotal - desconto);
    pdf.setFillColor(245, 245, 245);
    pdf.rect(margin + 130, y, 60, 7, 'F');
    pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text('Subtotal:', margin + 132, y + 5);
    pdf.text(formatarMoeda(subtotal), pageWidth - margin - 2, y + 5, { align: 'right' });
    y += 9;
    if (desconto > 0) {
        pdf.setFillColor(245, 245, 245);
        pdf.rect(margin + 130, y, 60, 7, 'F');
        pdf.text('Desconto:', margin + 132, y + 5);
        pdf.text('- ' + formatarMoeda(desconto), pageWidth - margin - 2, y + 5, { align: 'right' });
        y += 9;
    }
    pdf.setFillColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
    pdf.rect(margin + 130, y, 60, 9, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('Total:', margin + 132, y + 6);
    pdf.text(formatarMoeda(totalGeral), pageWidth - margin - 2, y + 6, { align: 'right' });
    y += 15;
    const observacoes = document.getElementById('propostaObservacoes').value || '';
    if (observacoes) {
        pdf.setFillColor(240, 248, 255);
        pdf.rect(margin, y, contentWidth, 8, 'F');
        pdf.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2]);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('CONDIÇÕES / OBSERVAÇÕES', margin + 2, y + 5.5);
        y += 12;

        pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        const linhasObs = pdf.splitTextToSize(observacoes, contentWidth);
        pdf.text(linhasObs, margin, y);
        y += (linhasObs.length * 4.5) + 10;
    }

    const prazo = document.getElementById('propostaPrazo').value || '';
    if (prazo) {
        pdf.setTextColor(corEscura[0], corEscura[1], corEscura[2]);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.text('Prazo de Entrega: ' + prazo, margin, y);
        y += 15;
    }
    if (y < pageHeight - 60) {
        y = pageHeight - 55;
        const assinaturaY = y;
        pdf.setDrawColor(corEscura[0], corEscura[1], corEscura[2]);
        pdf.line(margin + 10, assinaturaY, margin + 80, assinaturaY);
        pdf.line(pageWidth - margin - 80, assinaturaY, pageWidth - margin - 10, assinaturaY);
        pdf.setTextColor(corMedia[0], corMedia[1], corMedia[2]);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.text('_____________________________', margin + 10, assinaturaY + 5);
        pdf.text('_____________________________', pageWidth - margin - 80, assinaturaY + 5);
        
        pdf.text('Assinatura do Prestador', margin + 15, assinaturaY + 10);
        pdf.text('Assinatura do Cliente', pageWidth - margin - 75, assinaturaY + 10);
        const cidadeEmpresa = document.getElementById('empresaCidade').value || '';
        pdf.text(cidadeEmpresa + ', ' + propostaData, margin, assinaturaY + 20);
    }
    pdf.setFontSize(7);
    pdf.setTextColor(corMedia[0], corMedia[1], corMedia[2]);
    pdf.setFont('helvetica', 'normal');
    const cnpj = document.getElementById('empresaCnpj').value || '';
    const site = document.getElementById('empresaSite').value || '';
    const rodapeText = empresaNome + (cnpj ? ' | CNPJ: ' + cnpj : '') + (site ? ' | ' + site : '');
    pdf.text(rodapeText, pageWidth / 2, pageHeight - 8, { align: 'center' });
    const fileName = 'proposta_' + (propostaNumero || 'orcamento').replace(/\//g, '_') + '.pdf';
    pdf.save(fileName);
}
