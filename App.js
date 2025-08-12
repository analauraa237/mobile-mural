import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Button, FlatList, ActivityIndicator, TouchableOpacity, Modal, TextInput } from 'react-native';

const API_URL = 'https://api-mural.onrender.com/recados';

const formatarData = (dataISO) => {
    const data = new Date(dataISO);
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    const horas = String(data.getHours()).padStart(2, '0');
    const minutos = String(data.getMinutes()).padStart(2, '0');
    return `${dia}/${mes}/${ano}, ${horas}:${minutos}`;
};

const RecadoPost = ({ autor, mensagem, data_criacao }) => (
    <View style={styles.recadoPost}>
        <Text style={styles.autor}>{autor}</Text>
        <Text style={styles.mensagem}>{mensagem}</Text>
        <Text style={styles.data}>{formatarData(data_criacao)}</Text>
    </View>
);

export default function App() {
    const [recados, setRecados] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [autor, setAutor] = useState('');
    const [mensagem, setMensagem] = useState('');

    const buscarRecados = async () => {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`Erro ao buscar dados: ${response.statusText}`);
            }
            const data = await response.json();
            setRecados(data);
        } catch (error) {
            console.error('Falha ao carregar o mural:', error);
            // Em caso de falha, você pode definir uma mensagem de erro na tela
        } finally {
            setIsLoading(false);
        }
    };

    const ordenarRecadosPorAutor = () => {
        const recadosOrdenados = [...recados].sort((a, b) => a.autor.localeCompare(b.autor));
        setRecados(recadosOrdenados);
    };

    const postRecado = async () => {
        if (!autor || !mensagem) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        try {
            const novoRecado = { autor, mensagem };
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(novoRecado),
            });
            if (!response.ok) {
                throw new Error(`Erro ao adicionar recado: ${response.statusText}`);
            }
            setIsModalVisible(false);
            setAutor('');
            setMensagem('');
            buscarRecados(); // Atualiza a lista após o POST
        } catch (error) {
            console.error('Falha ao enviar o recado:', error);
            alert('Ocorreu um erro ao adicionar o recado. Tente novamente.');
        }
    };

    useEffect(() => {
        buscarRecados();
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>MURAL DE IDEIAS</Text>
                <Button title="Ordenar por Autor" onPress={ordenarRecadosPorAutor} />
            </View>
            <View style={styles.muralContainer}>
                {isLoading ? (
                    <ActivityIndicator size="large" color="#007bff" />
                ) : (
                    <FlatList
                        data={recados}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => <RecadoPost {...item} />}
                    />
                )}
            </View>

            <TouchableOpacity style={styles.addButton} onPress={() => setIsModalVisible(true)}>
                <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>ADICIONE UMA IDEIA</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Autor"
                            value={autor}
                            onChangeText={setAutor}
                        />
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descreva sua ideia..."
                            value={mensagem}
                            onChangeText={setMensagem}
                            multiline
                        />
                        <View style={styles.buttonContainer}>
                            <Button title="Cancelar" onPress={() => setIsModalVisible(false)} color="#666" />
                            <Button title="Adicionar" onPress={postRecado} color="#28a745" />
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f4f7f6',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#007bff',
    },
    muralContainer: {
        flex: 1,
    },
    recadoPost: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    autor: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        borderBottomWidth: 1,
        borderBottomColor: '#007bff',
        paddingBottom: 5,
        marginBottom: 5,
    },
    mensagem: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
    },
    data: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
        marginTop: 10,
    },
    addButton: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#28a745',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    addButtonText: {
        fontSize: 30,
        color: '#fff',
        lineHeight: 30,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        width: '90%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#007bff',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginBottom: 15,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
    },
});