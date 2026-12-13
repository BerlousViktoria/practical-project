import {supabase} from './supabase';

export const getEmployees = async() => {
    const{data, error} = await supabase
        .from('employees')
        .select('*')
        .order('id', {ascending: false});

    if(error){
        throw new Error(error.message)
    }

    return data;
}

export const addEmployee = async (employeeData) => {
    const{data, error} = await supabase
    .from('employees')
    .insert([employeeData])
    .select();

    if(error){
        throw new Error(error.message);
    }

    return data[0];
}

export const deleteEmployee = async (id) => {
    const{error} = await supabase
    .from('employees')
    .delete()
    .eq('id', id);

    if(error){
        throw new Error(error.message);
    }
}

export const updateEmployee = async (id, newData) => {
    const{data, error} = await supabase
        .from('employees')
        .update(newData)
        .eq('id', id)
        .select();

    if(error){
        throw new Error(error.message);
    }

    return data[0];
}

export const logAction = async (action) => {
    const{data, error} = await supabase
    .from('audit_logs')
    .insert([action])
    .select();

    if(error){
        throw new Error(error.message);
    }

    return data[0];
}


export const getLogs = async () => {
    const{data, error} = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', {ascending:false})

    if(error){
        throw new Error(error.message);
    }

    return data;
}


export const loginUser = async (login, password) => {
    const{data, error} = await supabase
    .from('users')
    .select('*')
    .eq('login', login)
    .eq('password', password)
    .single();

    if(error || !data ){
        throw new Error("Невірний пароль або логін");
    }

    return data;
}